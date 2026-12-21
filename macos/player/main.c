// Tokyo Nights player: a native macOS window around WebKit (WKWebView) that runs the game,
// so it opens as its own app instead of inside a browser.
//
// Written against the Objective-C runtime in plain C, so it cross-compiles from any machine
// with clang + ld64.lld (see tools/build-mac-player.sh) without the macOS SDK: AppKit and
// WebKit are loaded with dlopen and every message send goes through a typed objc_msgSend.
//
// usage: TokyoNightsPlayer [path/to/index.html]

typedef void *id;
typedef void *SEL;
typedef void *Class;
typedef void (*IMP)(void);
typedef signed char BOOL;
typedef unsigned long NSUInteger;
typedef struct { double x, y, w, h; } NSRect;
typedef struct { double w, h; } NSSize;

// libSystem
void *dlopen(const char *path, int mode);
void *dlsym(void *handle, const char *symbol);
char *dlerror(void);
char *getenv(const char *name);
long write(int fd, const void *buf, unsigned long n);
unsigned long strlen(const char *s);
// libobjc
id objc_msgSend(void);
id objc_msgSendSuper(void);
struct objc_super { id receiver; Class super_class; };
Class objc_getClass(const char *name);
SEL sel_registerName(const char *name);
Class objc_allocateClassPair(Class super, const char *name, unsigned long extra);
void objc_registerClassPair(Class cls);
BOOL class_addMethod(Class cls, SEL name, IMP imp, const char *types);
void *objc_getProtocol(const char *name);
BOOL class_addProtocol(Class cls, void *proto);

#define RTLD_NOW 2
#define YES ((BOOL)1)
#define NO ((BOOL)0)
#define nil ((id)0)
#define MSG(ret, ...) ((ret (*)(id, SEL, ##__VA_ARGS__))objc_msgSend)
#define S(name) sel_registerName(name)
#define C(name) ((id)objc_getClass(name))

static void logs(const char *a, const char *b) {
  write(2, "[player] ", 9); write(2, a, strlen(a));
  if (b) write(2, b, strlen(b));
  write(2, "\n", 1);
}
static id str(const char *s) { return MSG(id, const char *)(C("NSString"), S("stringWithUTF8String:"), s); }
static id cat(id a, id b) { return MSG(id, id)(a, S("stringByAppendingString:"), b); }
static const char *cstr(id s) { return s ? MSG(const char *)(s, S("UTF8String")) : ""; }
static BOOL responds(id o, const char *sel) { return o && MSG(BOOL, SEL)(o, S("respondsToSelector:"), S(sel)); }
static id alloc_init(const char *cls) { return MSG(id)(MSG(id)(C(cls), S("alloc")), S("init")); }

static id g_web, g_win, g_marker;

// ---------------------------------------------------------------- mouse capture
// Mouse look without pointer lock (which WebKit's window does not reliably grant): when the
// page asks (webkit.messageHandlers.tnMouse.postMessage('lock')), the cursor is hidden and
// held still, and every mouse movement is passed to the page as a delta (window.__tnLook,
// in hundredths of a point). 'unlock', or the app losing focus, gives the cursor back.
typedef int (*AssocFn)(int);
static AssocFn g_assoc;
static int g_captured;
static char *put_long(char *p, long v) {
  char t[24]; int n = 0;
  if (v < 0) { *p++ = '-'; v = -v; }
  do { t[n++] = (char)('0' + v % 10); v /= 10; } while (v && n < 22);
  while (n) *p++ = t[--n];
  return p;
}
static void run_js(const char *js) {
  if (g_web) MSG(void, id, id)(g_web, S("evaluateJavaScript:completionHandler:"), str(js), nil);
}
static void send_look(double dx, double dy) {
  char buf[96], *p = buf;
  const char *a = "window.__tnLook&&window.__tnLook(";
  while (*a) *p++ = *a++;
  p = put_long(p, (long)(dx * 100.0)); *p++ = ',';
  p = put_long(p, (long)(dy * 100.0)); *p++ = ')'; *p = 0;
  run_js(buf);
}
static void capture(int on) {
  if (on == g_captured) return;
  g_captured = on;
  if (g_assoc) g_assoc(on ? 0 : 1);
  MSG(void)(C("NSCursor"), S(on ? "hide" : "unhide"));
}
static void lose_capture(void) {
  if (!g_captured) return;
  capture(0);
  run_js("window.__tnLookLost&&window.__tnLookLost()");
}
// every event of the window passes here: while captured, mouse movements become look deltas
static void win_send(id self, SEL _cmd, id ev) {
  if (g_captured) {
    unsigned long t = MSG(unsigned long)(ev, S("type"));
    if (t == 5 || t == 6 || t == 7 || t == 27) { // moved, left / right / other dragged
      double dx = MSG(double)(ev, S("deltaX")), dy = MSG(double)(ev, S("deltaY"));
      if (dx != 0.0 || dy != 0.0) send_look(dx, dy);
    }
  }
  struct objc_super sup = { self, (Class)objc_getClass("NSWindow") };
  ((void (*)(struct objc_super *, SEL, id))objc_msgSendSuper)(&sup, _cmd, ev);
}
// the page's requests: 'lock' / 'unlock'
static void script_msg(id self, SEL _cmd, id ucc, id msg) {
  (void)self; (void)_cmd; (void)ucc;
  id body = MSG(id)(msg, S("body"));
  if (!responds(body, "UTF8String")) return;
  const char *b = cstr(body);
  if (b[0] == 'l') capture(1); else if (b[0] == 'u') capture(0);
}
static void app_resign(id self, SEL _cmd, id note) { (void)self; (void)_cmd; (void)note; lose_capture(); }
// no right-click menu (Reload, Inspect Element...) over the game
static void wv_menu(id self, SEL _cmd, id menu, id ev) {
  struct objc_super sup = { self, (Class)objc_getClass("WKWebView") };
  ((void (*)(struct objc_super *, SEL, id, id))objc_msgSendSuper)(&sup, _cmd, menu, ev);
  MSG(void)(menu, S("removeAllItems"));
}

// ---------------------------------------------------------------- delegate methods
// blocks: call the invoke pointer of the block literal
struct Block { void *isa; int flags; int reserved; void *invoke; };

static BOOL yes_imp(id self, SEL _cmd, id a) { (void)self; (void)_cmd; (void)a; return YES; }
static void noop_event(id self, SEL _cmd, id e) { (void)self; (void)_cmd; (void)e; } // swallow unhandled keys: no system beep
static void noop_sel(id self, SEL _cmd, SEL s) { (void)self; (void)_cmd; (void)s; }

static void did_finish_nav(id self, SEL _cmd, id wv, id nav) {
  (void)self; (void)_cmd; (void)wv; (void)nav;
  // the page is up: tell the launcher this build of the player works
  if (g_marker) MSG(BOOL, id, id *)(MSG(id)(C("NSFileManager"), S("defaultManager")), S("removeItemAtPath:error:"), g_marker, (id *)0);
}
static void did_fail_nav(id self, SEL _cmd, id wv, id nav, id err) {
  (void)self; (void)_cmd; (void)wv; (void)nav;
  logs("navigation failed: ", cstr(MSG(id)(err, S("localizedDescription"))));
}
static void web_closed(id self, SEL _cmd, id wv) {
  (void)self; (void)_cmd; (void)wv;
  MSG(void, id)(MSG(id)(C("NSApplication"), S("sharedApplication")), S("terminate:"), nil);
}
static void web_crashed(id self, SEL _cmd, id wv) {
  (void)self; (void)_cmd;
  logs("web content process ended, reloading", 0);
  MSG(id)(wv, S("reload"));
}
// pointer lock (mouse look): WebKit asks the UI delegate; allow it
static void plock_old(id self, SEL _cmd, id wv) { (void)self; (void)_cmd; (void)wv; }
static void plock_new(id self, SEL _cmd, id wv, struct Block *done) {
  (void)self; (void)_cmd; (void)wv;
  if (done) ((void (*)(struct Block *, BOOL))done->invoke)(done, YES);
}
static void plock_lost(id self, SEL _cmd, id wv) { (void)self; (void)_cmd; (void)wv; }
// alert() / confirm(): no dialogs in the game, just answer them
static void js_alert(id self, SEL _cmd, id wv, id msg, id frame, struct Block *done) {
  (void)self; (void)_cmd; (void)wv; (void)frame;
  logs("alert: ", cstr(msg));
  if (done) ((void (*)(struct Block *))done->invoke)(done);
}
static void js_confirm(id self, SEL _cmd, id wv, id msg, id frame, struct Block *done) {
  (void)self; (void)_cmd; (void)wv; (void)msg; (void)frame;
  if (done) ((void (*)(struct Block *, BOOL))done->invoke)(done, YES);
}

// ---------------------------------------------------------------- menu
static id menu_item(id menu, const char *title, const char *action, const char *key, NSUInteger mods) {
  id it = MSG(id, id, SEL, id)(menu, S("addItemWithTitle:action:keyEquivalent:"), str(title), action ? S(action) : 0, str(key));
  if (mods) MSG(void, NSUInteger)(it, S("setKeyEquivalentModifierMask:"), mods);
  return it;
}
static id submenu(id bar, const char *title) {
  id item = alloc_init("NSMenuItem");
  MSG(void, id)(bar, S("addItem:"), item);
  id m = MSG(id, id)(MSG(id)(C("NSMenu"), S("alloc")), S("initWithTitle:"), str(title));
  MSG(void, id)(item, S("setSubmenu:"), m);
  return m;
}
static void build_menu(id app) {
  id bar = alloc_init("NSMenu");
  id m = submenu(bar, "Tokyo Nights");
  menu_item(m, "About Tokyo Nights", "orderFrontStandardAboutPanel:", "", 0);
  MSG(void, id)(m, S("addItem:"), MSG(id)(C("NSMenuItem"), S("separatorItem")));
  menu_item(m, "Hide Tokyo Nights", "hide:", "h", 0);
  menu_item(m, "Hide Others", "hideOtherApplications:", "h", (1UL << 19) | (1UL << 20));
  menu_item(m, "Show All", "unhideAllApplications:", "", 0);
  MSG(void, id)(m, S("addItem:"), MSG(id)(C("NSMenuItem"), S("separatorItem")));
  menu_item(m, "Quit Tokyo Nights", "terminate:", "q", 0);
  id v = submenu(bar, "View");
  menu_item(v, "Enter Full Screen", "toggleFullScreen:", "f", (1UL << 18) | (1UL << 20));
  menu_item(v, "Reload", "reload:", "", 0);
  id w = submenu(bar, "Window");
  menu_item(w, "Minimize", "performMiniaturize:", "m", 0);
  menu_item(w, "Zoom", "performZoom:", "", 0);
  menu_item(w, "Close", "performClose:", "w", 0);
  MSG(void, id)(app, S("setMainMenu:"), bar);
  MSG(void, id)(app, S("setWindowsMenu:"), w);
}

static void fail(const char *msg) {
  logs(msg, 0);
  id a = alloc_init("NSAlert");
  if (!a) return;
  MSG(void, id)(a, S("setMessageText:"), str("Tokyo Nights"));
  MSG(void, id)(a, S("setInformativeText:"), str(msg));
  MSG(long)(a, S("runModal"));
}

int main(int argc, char **argv) {
  if (!dlopen("/System/Library/Frameworks/AppKit.framework/AppKit", RTLD_NOW)) { logs("no AppKit: ", dlerror()); return 3; }
  if (!dlopen("/System/Library/Frameworks/WebKit.framework/WebKit", RTLD_NOW)) { logs("no WebKit: ", dlerror()); return 3; }
  void *cg = dlopen("/System/Library/Frameworks/CoreGraphics.framework/CoreGraphics", RTLD_NOW);
  g_assoc = (AssocFn)dlsym(cg ? cg : (void *)-2, "CGAssociateMouseAndMouseCursorPosition");
  if (!g_assoc) logs("no mouse capture: ", dlerror());
  id pool = alloc_init("NSAutoreleasePool");
  id app = MSG(id)(C("NSApplication"), S("sharedApplication"));
  MSG(BOOL, long)(app, S("setActivationPolicy:"), 0); // regular app: dock icon and menu bar

  // paths
  const char *home = getenv("HOME");
  id support = cat(str(home ? home : ""), str("/Library/Application Support/Tokyo Nights"));
  g_marker = MSG(id)(cat(support, str("/.player-starting")), S("retain"));
  id index = argc > 1 ? str(argv[1]) : cat(support, str("/current/game/index.html"));
  id fm = MSG(id)(C("NSFileManager"), S("defaultManager"));
  if (!MSG(BOOL, id)(fm, S("fileExistsAtPath:"), index)) {
    fail("The game files are missing. Open Tokyo Nights again to download them.");
    return 2;
  }
  id root = MSG(id)(MSG(id)(index, S("stringByDeletingLastPathComponent")), S("stringByDeletingLastPathComponent"));

  // delegate class: app, navigation and UI delegate in one
  Class D = objc_allocateClassPair(objc_getClass("NSObject"), "TNDelegate", 0);
  class_addMethod(D, S("applicationShouldTerminateAfterLastWindowClosed:"), (IMP)yes_imp, "c@:@");
  class_addMethod(D, S("webView:didFinishNavigation:"), (IMP)did_finish_nav, "v@:@@");
  class_addMethod(D, S("webView:didFailProvisionalNavigation:withError:"), (IMP)did_fail_nav, "v@:@@@");
  class_addMethod(D, S("webView:didFailNavigation:withError:"), (IMP)did_fail_nav, "v@:@@@");
  class_addMethod(D, S("webViewDidClose:"), (IMP)web_closed, "v@:@");
  class_addMethod(D, S("webViewWebContentProcessDidTerminate:"), (IMP)web_crashed, "v@:@");
  class_addMethod(D, S("_webViewRequestPointerLock:"), (IMP)plock_old, "v@:@");
  class_addMethod(D, S("_webViewDidRequestPointerLock:completionHandler:"), (IMP)plock_new, "v@:@@?");
  class_addMethod(D, S("_webViewDidLosePointerLock:"), (IMP)plock_lost, "v@:@");
  class_addMethod(D, S("webView:runJavaScriptAlertPanelWithMessage:initiatedByFrame:completionHandler:"), (IMP)js_alert, "v@:@@@@?");
  class_addMethod(D, S("webView:runJavaScriptConfirmPanelWithMessage:initiatedByFrame:completionHandler:"), (IMP)js_confirm, "v@:@@@@?");
  class_addMethod(D, S("userContentController:didReceiveScriptMessage:"), (IMP)script_msg, "v@:@@");
  class_addMethod(D, S("applicationDidResignActive:"), (IMP)app_resign, "v@:@");
  class_addMethod(D, S("applicationWillTerminate:"), (IMP)app_resign, "v@:@");
  const char *protos[] = { "NSApplicationDelegate", "WKNavigationDelegate", "WKUIDelegate", "WKScriptMessageHandler" };
  for (int i = 0; i < 4; i++) { void *p = objc_getProtocol(protos[i]); if (p) class_addProtocol(D, p); }
  objc_registerClassPair(D);
  id del = MSG(id)(MSG(id)((id)D, S("alloc")), S("init"));
  MSG(void, id)(app, S("setDelegate:"), del);

  // window that swallows unhandled key presses (otherwise every WASD press beeps)
  Class Wc = objc_allocateClassPair(objc_getClass("NSWindow"), "TNWindow", 0);
  class_addMethod(Wc, S("keyDown:"), (IMP)noop_event, "v@:@");
  class_addMethod(Wc, S("noResponderFor:"), (IMP)noop_sel, "v@::");
  class_addMethod(Wc, S("sendEvent:"), (IMP)win_send, "v@:@");
  objc_registerClassPair(Wc);
  // web view without the right-click menu
  Class Vc = objc_allocateClassPair(objc_getClass("WKWebView"), "TNWebView", 0);
  class_addMethod(Vc, S("willOpenMenu:withEvent:"), (IMP)wv_menu, "v@:@@");
  objc_registerClassPair(Vc);

  build_menu(app);

  NSRect frame = { 0, 0, 1440, 860 };
  id win = MSG(id, NSRect, NSUInteger, NSUInteger, BOOL)(MSG(id)((id)Wc, S("alloc")),
    S("initWithContentRect:styleMask:backing:defer:"), frame, 1 | 2 | 4 | 8, 2, NO);
  g_win = win;
  MSG(void, id)(win, S("setTitle:"), str("Tokyo Nights"));
  MSG(void, NSSize)(win, S("setContentMinSize:"), (NSSize){ 800, 480 });
  MSG(void, NSUInteger)(win, S("setCollectionBehavior:"), 1UL << 7); // full screen with the green button
  MSG(void, id)(win, S("setBackgroundColor:"), MSG(id)(C("NSColor"), S("blackColor")));
  if (responds(win, "setAppearance:")) {
    id dark = MSG(id, id)(C("NSAppearance"), S("appearanceNamed:"), str("NSAppearanceNameDarkAqua"));
    if (dark) MSG(void, id)(win, S("setAppearance:"), dark);
  }
  MSG(void, BOOL)(win, S("setAcceptsMouseMovedEvents:"), YES);
  MSG(void)(win, S("center"));
  MSG(BOOL, id)(win, S("setFrameAutosaveName:"), str("TokyoNightsWindow"));

  // web view
  id cfg = alloc_init("WKWebViewConfiguration");
  id prefs = MSG(id)(cfg, S("preferences"));
  if (responds(prefs, "setElementFullscreenEnabled:")) MSG(void, BOOL)(prefs, S("setElementFullscreenEnabled:"), YES);
  else if (responds(prefs, "_setFullScreenEnabled:")) MSG(void, BOOL)(prefs, S("_setFullScreenEnabled:"), YES);
  if (responds(prefs, "_setAllowFileAccessFromFileURLs:")) MSG(void, BOOL)(prefs, S("_setAllowFileAccessFromFileURLs:"), YES);
  if (responds(prefs, "_setDeveloperExtrasEnabled:")) MSG(void, BOOL)(prefs, S("_setDeveloperExtrasEnabled:"), YES);
  if (responds(cfg, "setMediaTypesRequiringUserActionForPlayback:")) MSG(void, NSUInteger)(cfg, S("setMediaTypesRequiringUserActionForPlayback:"), 0);
  if (responds(cfg, "setApplicationNameForUserAgent:")) MSG(void, id)(cfg, S("setApplicationNameForUserAgent:"), str("TokyoNightsApp/2"));
  // the page's channel for mouse capture (see capture() above)
  MSG(void, id, id)(MSG(id)(cfg, S("userContentController")), S("addScriptMessageHandler:name:"), del, str("tnMouse"));
  id web = MSG(id, NSRect, id)(MSG(id)((id)Vc, S("alloc")), S("initWithFrame:configuration:"), frame, cfg);
  if (!web) { fail("WebKit could not create the game view."); return 4; }
  g_web = web;
  MSG(void, NSUInteger)(web, S("setAutoresizingMask:"), 2 | 16);
  MSG(void, id)(web, S("setNavigationDelegate:"), del);
  MSG(void, id)(web, S("setUIDelegate:"), del);
  if (responds(web, "_setDrawsBackground:")) MSG(void, BOOL)(web, S("_setDrawsBackground:"), NO);
  if (responds(web, "setInspectable:")) MSG(void, BOOL)(web, S("setInspectable:"), YES);
  MSG(void, id)(win, S("setContentView:"), web);

  id url = MSG(id, id)(C("NSURL"), S("fileURLWithPath:"), index);
  id dir = MSG(id, id, BOOL)(C("NSURL"), S("fileURLWithPath:isDirectory:"), root, YES);
  MSG(id, id, id)(web, S("loadFileURL:allowingReadAccessToURL:"), url, dir);

  MSG(void, id)(win, S("makeKeyAndOrderFront:"), nil);
  MSG(BOOL, id)(win, S("makeFirstResponder:"), web);
  MSG(void, BOOL)(app, S("activateIgnoringOtherApps:"), YES);
  logs("window open: ", cstr(index));
  MSG(void)(pool, S("drain"));
  MSG(void)(app, S("run"));
  return 0;
}
