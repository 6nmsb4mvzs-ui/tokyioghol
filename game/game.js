(()=>{var Ou=0,Ih=1,Uu=2;var oa=1,nl=2,fr=3,ii=0,dn=1,_n=2,Ui=0,ur=1,Bi=2,Ph=3,Lh=4,il=5;var ki=100,Bu=101,ku=102,Hu=103,Gu=104,la=200,sl=201,Wu=202,Vu=203,Nh=204,Dh=205,Xu=206,Yu=207,rl=208,qu=209,Ku=210,Zu=211,Ju=212,$u=213,ju=214,So=0,wo=1,To=2,tr=3,Eo=4,Ao=5,Ro=6,Co=7,zh=0,Qu=1,t0=2,_i=0,ca=1,ha=2,fa=3,Cs=4,ua=5,da=6,pa=7;var Fh=300,Is=301,dr=302,al=303,ol=304,Ts=1e3,di=1001,Io=1002,an=1003,e0=1004;var ma=1005;var He=1006,ll=1007;var vn=1008;var yn=1009,Oh=1010,Uh=1011,pr=1012,cl=1013,si=1014,Zn=1015,Ke=1016,hl=1017,fl=1018,Ps=1020,Bh=35902,kh=35899,Hh=1021,Gh=1022,ri=1023,Li=1026,Hi=1027,mr=1028,ul=1029,hs=1030,dl=1031;var pl=1033,ga=33776,xa=33777,_a=33778,va=33779,ml=35840,gl=35841,xl=35842,_l=35843,vl=36196,yl=37492,Ml=37496,bl=37488,Sl=37489,ya=37490,wl=37491,Tl=37808,El=37809,Al=37810,Rl=37811,Cl=37812,Il=37813,Pl=37814,Ll=37815,Nl=37816,Dl=37817,zl=37818,Fl=37819,Ol=37820,Ul=37821,Bl=36492,kl=36494,Hl=36495,Gl=36283,Wl=36284,Ma=36285,Vl=36286;var Br=2300,Po=2301,Mo=2302,Mh=2303,bh=2400,Sh=2401,wh=2402;var n0=3200;var Xl=0,i0=1,Gi="",Ue="srgb",kr="srgb-linear",Hr="linear",pe="srgb";var bo=7680;var s0=519,r0=512,a0=513,o0=514,Wh=515,l0=516,c0=517,Vh=518,Xh=519,h0=35044;var Yh="300 es",qn=2e3,er=2001;function Sp(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function wp(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Gr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function f0(){let s=Gr("canvas");return s.style.display="block",s}var au={},nr=null;function qh(...s){let t="THREE."+s.shift();nr?nr("log",t,...s):console.log(t,...s)}function u0(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function zt(...s){s=u0(s);let t="THREE."+s.shift();if(nr)nr("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Gt(...s){s=u0(s);let t="THREE."+s.shift();if(nr)nr("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Ur(...s){let t=s.join(" ");t in au||(au[t]=!0,zt(...s))}function d0(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var p0={[So]:So,[To]:Ro,[Eo]:Eo,[tr]:Ao,[wo]:wo,[Ro]:To,[Co]:Co,[Ao]:tr},pi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},gn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var jc=Math.PI/180,Lo=180/Math.PI;function ba(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(gn[s&255]+gn[s>>8&255]+gn[s>>16&255]+gn[s>>24&255]+"-"+gn[t&255]+gn[t>>8&255]+"-"+gn[t>>16&15|64]+gn[t>>24&255]+"-"+gn[e&63|128]+gn[e>>8&255]+"-"+gn[e>>16&255]+gn[e>>24&255]+gn[n&255]+gn[n>>8&255]+gn[n>>16&255]+gn[n>>24&255]).toLowerCase()}function le(s,t,e){return Math.max(t,Math.min(e,s))}function Tp(s,t){return(s%t+t)%t}function Qc(s,t,e){return(1-e)*s+e*t}function m0(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Kh(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Ep(s,t){if(t.constructor===Float32Array)return s;let e=Kh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Ap(s,t){if(t.constructor===Float32Array)return s;let e=Kh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var Qh=class Qh{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=le(this.x,t.x,e.x),this.y=le(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=le(this.x,t,e),this.y=le(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(le(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(le(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Qh.prototype.isVector2=!0;var Lt=Qh,Kn=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],f=n[i+3],u=r[a+0],d=r[a+1],p=r[a+2],g=r[a+3];if(f!==g||l!==u||c!==d||h!==p){let x=l*u+c*d+h*p+f*g;x<0&&(u=-u,d=-d,p=-p,g=-g,x=-x);let m=1-o;if(x<.9995){let _=Math.acos(x),v=Math.sin(_);m=Math.sin(m*_)/v,o=Math.sin(o*_)/v,l=l*m+u*o,c=c*m+d*o,h=h*m+p*o,f=f*m+g*o}else{l=l*m+u*o,c=c*m+d*o,h=h*m+p*o,f=f*m+g*o;let _=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=_,c*=_,h*=_,f*=_}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],f=r[a],u=r[a+1],d=r[a+2],p=r[a+3];return t[e]=o*p+h*f+l*d-c*u,t[e+1]=l*p+h*u+c*f-o*d,t[e+2]=c*p+h*d+o*u-l*f,t[e+3]=h*p-o*f-l*u-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),f=o(r/2),u=l(n/2),d=l(i/2),p=l(r/2);switch(a){case"XYZ":this._x=u*h*f+c*d*p,this._y=c*d*f-u*h*p,this._z=c*h*p+u*d*f,this._w=c*h*f-u*d*p;break;case"YXZ":this._x=u*h*f+c*d*p,this._y=c*d*f-u*h*p,this._z=c*h*p-u*d*f,this._w=c*h*f+u*d*p;break;case"ZXY":this._x=u*h*f-c*d*p,this._y=c*d*f+u*h*p,this._z=c*h*p+u*d*f,this._w=c*h*f-u*d*p;break;case"ZYX":this._x=u*h*f-c*d*p,this._y=c*d*f+u*h*p,this._z=c*h*p-u*d*f,this._w=c*h*f+u*d*p;break;case"YZX":this._x=u*h*f+c*d*p,this._y=c*d*f+u*h*p,this._z=c*h*p-u*d*f,this._w=c*h*f-u*d*p;break;case"XZY":this._x=u*h*f-c*d*p,this._y=c*d*f-u*h*p,this._z=c*h*p+u*d*f,this._w=c*h*f+u*d*p;break;default:zt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],f=e[10],u=n+o+f;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-i)*d}else if(n>o&&n>f){let d=2*Math.sqrt(1+n-o-f);this._w=(h-l)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(r+c)/d}else if(o>f){let d=2*Math.sqrt(1+o-n-f);this._w=(r-c)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+f-n-o);this._w=(a-i)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(le(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},tf=class tf{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ou.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ou.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),f=2*(r*n-a*e);return this.x=e+l*c+a*f-o*h,this.y=n+l*h+o*c-r*f,this.z=i+l*f+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=le(this.x,t.x,e.x),this.y=le(this.y,t.y,e.y),this.z=le(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=le(this.x,t,e),this.y=le(this.y,t,e),this.z=le(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(le(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return th.copy(this).projectOnVector(t),this.sub(th)}reflect(t){return this.sub(th.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(le(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};tf.prototype.isVector3=!0;var U=tf,th=new U,ou=new Kn,ef=class ef{constructor(t,e,n,i,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],f=n[7],u=n[2],d=n[5],p=n[8],g=i[0],x=i[3],m=i[6],_=i[1],v=i[4],y=i[7],b=i[2],w=i[5],M=i[8];return r[0]=a*g+o*_+l*b,r[3]=a*x+o*v+l*w,r[6]=a*m+o*y+l*M,r[1]=c*g+h*_+f*b,r[4]=c*x+h*v+f*w,r[7]=c*m+h*y+f*M,r[2]=u*g+d*_+p*b,r[5]=u*x+d*v+p*w,r[8]=u*m+d*y+p*M,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=h*a-o*c,u=o*l-h*r,d=c*r-a*l,p=e*f+n*u+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/p;return t[0]=f*g,t[1]=(i*c-h*n)*g,t[2]=(o*n-i*a)*g,t[3]=u*g,t[4]=(h*e-i*l)*g,t[5]=(i*r-o*e)*g,t[6]=d*g,t[7]=(n*l-c*e)*g,t[8]=(a*e-n*r)*g,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Ur("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(eh.makeScale(t,e)),this}rotate(t){return Ur("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(eh.makeRotation(-t)),this}translate(t,e){return Ur("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(eh.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};ef.prototype.isMatrix3=!0;var Wt=ef,eh=new Wt,lu=new Wt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),cu=new Wt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Rp(){let s={enabled:!0,workingColorSpace:kr,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===pe&&(i.r=Pi(i.r),i.g=Pi(i.g),i.b=Pi(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===pe&&(i.r=Qs(i.r),i.g=Qs(i.g),i.b=Qs(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Gi?Hr:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[kr]:{primaries:t,whitePoint:n,transfer:Hr,toXYZ:lu,fromXYZ:cu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ue},outputColorSpaceConfig:{drawingBufferColorSpace:Ue}},[Ue]:{primaries:t,whitePoint:n,transfer:pe,toXYZ:lu,fromXYZ:cu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ue}}}),s}var te=Rp();function Pi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Qs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Bs,No=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Bs===void 0&&(Bs=Gr("canvas")),Bs.width=t.width,Bs.height=t.height;let i=Bs.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Bs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Gr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Pi(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Pi(e[n]/255)*255):e[n]=Pi(e[n]);return{data:e,width:t.width,height:t.height}}else return zt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Cp=0,ir=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Cp++}),this.uuid=ba(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(nh(i[a].image)):r.push(nh(i[a]))}else r=nh(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function nh(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?No.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(zt("Texture: Unable to serialize Texture."),{})}var Ip=0,ih=new U,An=class s extends pi{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=di,i=di,r=He,a=vn,o=ri,l=yn,c=s.DEFAULT_ANISOTROPY,h=Gi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ip++}),this.uuid=ba(),this.name="",this.source=new ir(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Lt(0,0),this.repeat=new Lt(1,1),this.center=new Lt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Wt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ih).x}get height(){return this.source.getSize(ih).y}get depth(){return this.source.getSize(ih).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){zt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){zt(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Fh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ts:t.x=t.x-Math.floor(t.x);break;case di:t.x=t.x<0?0:1;break;case Io:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ts:t.y=t.y-Math.floor(t.y);break;case di:t.y=t.y<0?0:1;break;case Io:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};An.DEFAULT_IMAGE=null;An.DEFAULT_MAPPING=Fh;An.DEFAULT_ANISOTROPY=1;var nf=class nf{constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],h=l[4],f=l[8],u=l[1],d=l[5],p=l[9],g=l[2],x=l[6],m=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-g)<.01&&Math.abs(p-x)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+g)<.1&&Math.abs(p+x)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(c+1)/2,y=(d+1)/2,b=(m+1)/2,w=(h+u)/4,M=(f+g)/4,T=(p+x)/4;return v>y&&v>b?v<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(v),i=w/n,r=M/n):y>b?y<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(y),n=w/i,r=T/i):b<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(b),n=M/r,i=T/r),this.set(n,i,r,e),this}let _=Math.sqrt((x-p)*(x-p)+(f-g)*(f-g)+(u-h)*(u-h));return Math.abs(_)<.001&&(_=1),this.x=(x-p)/_,this.y=(f-g)/_,this.z=(u-h)/_,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=le(this.x,t.x,e.x),this.y=le(this.y,t.y,e.y),this.z=le(this.z,t.z,e.z),this.w=le(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=le(this.x,t,e),this.y=le(this.y,t,e),this.z=le(this.z,t,e),this.w=le(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(le(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};nf.prototype.isVector4=!0;var ve=nf,Do=class extends pi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:He,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ve(0,0,t,e),this.scissorTest=!1,this.viewport=new ve(0,0,t,e),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new An({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:He,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new ir(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ke=class extends Do{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},is=class extends An{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=an,this.minFilter=an,this.wrapR=di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var zo=class extends An{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=an,this.minFilter=an,this.wrapR=di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var el=class el{constructor(t,e,n,i,r,a,o,l,c,h,f,u,d,p,g,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,f,u,d,p,g,x)}set(t,e,n,i,r,a,o,l,c,h,f,u,d,p,g,x){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=i,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=f,m[14]=u,m[3]=d,m[7]=p,m[11]=g,m[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new el().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/ks.setFromMatrixColumn(t,0).length(),r=1/ks.setFromMatrixColumn(t,1).length(),a=1/ks.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let u=a*h,d=a*f,p=o*h,g=o*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=d+p*c,e[5]=u-g*c,e[9]=-o*l,e[2]=g-u*c,e[6]=p+d*c,e[10]=a*l}else if(t.order==="YXZ"){let u=l*h,d=l*f,p=c*h,g=c*f;e[0]=u+g*o,e[4]=p*o-d,e[8]=a*c,e[1]=a*f,e[5]=a*h,e[9]=-o,e[2]=d*o-p,e[6]=g+u*o,e[10]=a*l}else if(t.order==="ZXY"){let u=l*h,d=l*f,p=c*h,g=c*f;e[0]=u-g*o,e[4]=-a*f,e[8]=p+d*o,e[1]=d+p*o,e[5]=a*h,e[9]=g-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let u=a*h,d=a*f,p=o*h,g=o*f;e[0]=l*h,e[4]=p*c-d,e[8]=u*c+g,e[1]=l*f,e[5]=g*c+u,e[9]=d*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let u=a*l,d=a*c,p=o*l,g=o*c;e[0]=l*h,e[4]=g-u*f,e[8]=p*f+d,e[1]=f,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*f+p,e[10]=u-g*f}else if(t.order==="XZY"){let u=a*l,d=a*c,p=o*l,g=o*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=u*f+g,e[5]=a*h,e[9]=d*f-p,e[2]=p*f-d,e[6]=o*h,e[10]=g*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Pp,t,Lp)}lookAt(t,e,n){let i=this.elements;return Nn.subVectors(t,e),Nn.lengthSq()===0&&(Nn.z=1),Nn.normalize(),$i.crossVectors(n,Nn),$i.lengthSq()===0&&(Math.abs(n.z)===1?Nn.x+=1e-4:Nn.z+=1e-4,Nn.normalize(),$i.crossVectors(n,Nn)),$i.normalize(),Za.crossVectors(Nn,$i),i[0]=$i.x,i[4]=Za.x,i[8]=Nn.x,i[1]=$i.y,i[5]=Za.y,i[9]=Nn.y,i[2]=$i.z,i[6]=Za.z,i[10]=Nn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],f=n[5],u=n[9],d=n[13],p=n[2],g=n[6],x=n[10],m=n[14],_=n[3],v=n[7],y=n[11],b=n[15],w=i[0],M=i[4],T=i[8],P=i[12],R=i[1],C=i[5],D=i[9],F=i[13],I=i[2],H=i[6],G=i[10],B=i[14],V=i[3],X=i[7],$=i[11],et=i[15];return r[0]=a*w+o*R+l*I+c*V,r[4]=a*M+o*C+l*H+c*X,r[8]=a*T+o*D+l*G+c*$,r[12]=a*P+o*F+l*B+c*et,r[1]=h*w+f*R+u*I+d*V,r[5]=h*M+f*C+u*H+d*X,r[9]=h*T+f*D+u*G+d*$,r[13]=h*P+f*F+u*B+d*et,r[2]=p*w+g*R+x*I+m*V,r[6]=p*M+g*C+x*H+m*X,r[10]=p*T+g*D+x*G+m*$,r[14]=p*P+g*F+x*B+m*et,r[3]=_*w+v*R+y*I+b*V,r[7]=_*M+v*C+y*H+b*X,r[11]=_*T+v*D+y*G+b*$,r[15]=_*P+v*F+y*B+b*et,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],f=t[6],u=t[10],d=t[14],p=t[3],g=t[7],x=t[11],m=t[15],_=l*d-c*u,v=o*d-c*f,y=o*u-l*f,b=a*d-c*h,w=a*u-l*h,M=a*f-o*h;return e*(g*_-x*v+m*y)-n*(p*_-x*b+m*w)+i*(p*v-g*b+m*M)-r*(p*y-g*w+x*M)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+i*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=t[9],u=t[10],d=t[11],p=t[12],g=t[13],x=t[14],m=t[15],_=e*o-n*a,v=e*l-i*a,y=e*c-r*a,b=n*l-i*o,w=n*c-r*o,M=i*c-r*l,T=h*g-f*p,P=h*x-u*p,R=h*m-d*p,C=f*x-u*g,D=f*m-d*g,F=u*m-d*x,I=_*F-v*D+y*C+b*R-w*P+M*T;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/I;return t[0]=(o*F-l*D+c*C)*H,t[1]=(i*D-n*F-r*C)*H,t[2]=(g*M-x*w+m*b)*H,t[3]=(u*w-f*M-d*b)*H,t[4]=(l*R-a*F-c*P)*H,t[5]=(e*F-i*R+r*P)*H,t[6]=(x*y-p*M-m*v)*H,t[7]=(h*M-u*y+d*v)*H,t[8]=(a*D-o*R+c*T)*H,t[9]=(n*R-e*D-r*T)*H,t[10]=(p*w-g*y+m*_)*H,t[11]=(f*y-h*w-d*_)*H,t[12]=(o*P-a*C-l*T)*H,t[13]=(e*C-n*P+i*T)*H,t[14]=(g*v-p*b-x*_)*H,t[15]=(h*b-f*v+u*_)*H,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,f=o+o,u=r*c,d=r*h,p=r*f,g=a*h,x=a*f,m=o*f,_=l*c,v=l*h,y=l*f,b=n.x,w=n.y,M=n.z;return i[0]=(1-(g+m))*b,i[1]=(d+y)*b,i[2]=(p-v)*b,i[3]=0,i[4]=(d-y)*w,i[5]=(1-(u+m))*w,i[6]=(x+_)*w,i[7]=0,i[8]=(p+v)*M,i[9]=(x-_)*M,i[10]=(1-(u+g))*M,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=ks.set(i[0],i[1],i[2]).length(),o=ks.set(i[4],i[5],i[6]).length(),l=ks.set(i[8],i[9],i[10]).length();r<0&&(a=-a),Qn.copy(this);let c=1/a,h=1/o,f=1/l;return Qn.elements[0]*=c,Qn.elements[1]*=c,Qn.elements[2]*=c,Qn.elements[4]*=h,Qn.elements[5]*=h,Qn.elements[6]*=h,Qn.elements[8]*=f,Qn.elements[9]*=f,Qn.elements[10]*=f,e.setFromRotationMatrix(Qn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,i,r,a,o=qn,l=!1){let c=this.elements,h=2*r/(e-t),f=2*r/(n-i),u=(e+t)/(e-t),d=(n+i)/(n-i),p,g;if(l)p=r/(a-r),g=a*r/(a-r);else if(o===qn)p=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===er)p=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=qn,l=!1){let c=this.elements,h=2/(e-t),f=2/(n-i),u=-(e+t)/(e-t),d=-(n+i)/(n-i),p,g;if(l)p=1/(a-r),g=a/(a-r);else if(o===qn)p=-2/(a-r),g=-(a+r)/(a-r);else if(o===er)p=-1/(a-r),g=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};el.prototype.isMatrix4=!0;var de=el,ks=new U,Qn=new de,Pp=new U(0,0,0),Lp=new U(1,1,1),$i=new U,Za=new U,Nn=new U,hu=new de,fu=new Kn,Ni=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],f=i[2],u=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(le(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-le(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(le(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-le(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(le(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-le(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:zt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return hu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(hu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return fu.setFromEuler(this),this.setFromQuaternion(fu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ni.DEFAULT_ORDER="XYZ";var Wr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Np=0,uu=new U,Hs=new Kn,Ei=new de,Ja=new U,Pr=new U,Dp=new U,zp=new Kn,du=new U(1,0,0),pu=new U(0,1,0),mu=new U(0,0,1),gu={type:"added"},Fp={type:"removed"},Gs={type:"childadded",child:null},sh={type:"childremoved",child:null},on=class s extends pi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Np++}),this.uuid=ba(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new U,e=new Ni,n=new Kn,i=new U(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new de},normalMatrix:{value:new Wt}}),this.matrix=new de,this.matrixWorld=new de,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Wr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Hs.setFromAxisAngle(t,e),this.quaternion.multiply(Hs),this}rotateOnWorldAxis(t,e){return Hs.setFromAxisAngle(t,e),this.quaternion.premultiply(Hs),this}rotateX(t){return this.rotateOnAxis(du,t)}rotateY(t){return this.rotateOnAxis(pu,t)}rotateZ(t){return this.rotateOnAxis(mu,t)}translateOnAxis(t,e){return uu.copy(t).applyQuaternion(this.quaternion),this.position.add(uu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(du,t)}translateY(t){return this.translateOnAxis(pu,t)}translateZ(t){return this.translateOnAxis(mu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ei.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ja.copy(t):Ja.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Pr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ei.lookAt(Pr,Ja,this.up):Ei.lookAt(Ja,Pr,this.up),this.quaternion.setFromRotationMatrix(Ei),i&&(Ei.extractRotation(i.matrixWorld),Hs.setFromRotationMatrix(Ei),this.quaternion.premultiply(Hs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Gt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(gu),Gs.child=t,this.dispatchEvent(Gs),Gs.child=null):Gt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Fp),sh.child=t,this.dispatchEvent(sh),sh.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ei.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ei.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ei),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(gu),Gs.child=t,this.dispatchEvent(Gs),Gs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Pr,t,Dp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Pr,zp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),f=a(t.shapes),u=a(t.skeletons),d=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};on.DEFAULT_UP=new U(0,1,0);on.DEFAULT_MATRIX_AUTO_UPDATE=!0;on.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var $e=class extends on{constructor(){super(),this.isGroup=!0,this.type="Group"}},Op={type:"move"},sr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new $e,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new $e,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new $e,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let g of t.hand.values()){let x=e.getJointPose(g,n),m=this._getHandJoint(c,g);x!==null&&(m.matrix.fromArray(x.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=x.radius),m.visible=x!==null}let h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,p=.005;c.inputState.pinching&&u>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Op)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new $e;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},g0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ji={h:0,s:0,l:0},$a={h:0,s:0,l:0};function rh(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var ft=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ue){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,te.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=te.workingColorSpace){return this.r=t,this.g=e,this.b=n,te.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=te.workingColorSpace){if(t=Tp(t,1),e=le(e,0,1),n=le(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=rh(a,r,t+1/3),this.g=rh(a,r,t),this.b=rh(a,r,t-1/3)}return te.colorSpaceToWorking(this,i),this}setStyle(t,e=Ue){function n(r){r!==void 0&&parseFloat(r)<1&&zt("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:zt("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);zt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ue){let n=g0[t.toLowerCase()];return n!==void 0?this.setHex(n,e):zt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Pi(t.r),this.g=Pi(t.g),this.b=Pi(t.b),this}copyLinearToSRGB(t){return this.r=Qs(t.r),this.g=Qs(t.g),this.b=Qs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ue){return te.workingToColorSpace(xn.copy(this),t),Math.round(le(xn.r*255,0,255))*65536+Math.round(le(xn.g*255,0,255))*256+Math.round(le(xn.b*255,0,255))}getHexString(t=Ue){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=te.workingColorSpace){te.workingToColorSpace(xn.copy(this),e);let n=xn.r,i=xn.g,r=xn.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let f=a-o;switch(c=h<=.5?f/(a+o):f/(2-a-o),a){case n:l=(i-r)/f+(i<r?6:0);break;case i:l=(r-n)/f+2;break;case r:l=(n-i)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=te.workingColorSpace){return te.workingToColorSpace(xn.copy(this),e),t.r=xn.r,t.g=xn.g,t.b=xn.b,t}getStyle(t=Ue){te.workingToColorSpace(xn.copy(this),t);let e=xn.r,n=xn.g,i=xn.b;return t!==Ue?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(ji),this.setHSL(ji.h+t,ji.s+e,ji.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ji),t.getHSL($a);let n=Qc(ji.h,$a.h,e),i=Qc(ji.s,$a.s,e),r=Qc(ji.l,$a.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},xn=new ft;ft.NAMES=g0;var Vr=class s{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new ft(t),this.density=e}clone(){return new s(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var rr=class extends on{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ni,this.environmentIntensity=1,this.environmentRotation=new Ni,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},ti=new U,Ai=new U,ah=new U,Ri=new U,Ws=new U,Vs=new U,xu=new U,oh=new U,lh=new U,ch=new U,hh=new ve,fh=new ve,uh=new ve,ns=class s{constructor(t=new U,e=new U,n=new U){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),ti.subVectors(t,e),i.cross(ti);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){ti.subVectors(i,e),Ai.subVectors(n,e),ah.subVectors(t,e);let a=ti.dot(ti),o=ti.dot(Ai),l=ti.dot(ah),c=Ai.dot(Ai),h=Ai.dot(ah),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;let u=1/f,d=(c*l-o*h)*u,p=(a*h-o*l)*u;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Ri)===null?!1:Ri.x>=0&&Ri.y>=0&&Ri.x+Ri.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,Ri)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ri.x),l.addScaledVector(a,Ri.y),l.addScaledVector(o,Ri.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return hh.setScalar(0),fh.setScalar(0),uh.setScalar(0),hh.fromBufferAttribute(t,e),fh.fromBufferAttribute(t,n),uh.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(hh,r.x),a.addScaledVector(fh,r.y),a.addScaledVector(uh,r.z),a}static isFrontFacing(t,e,n,i){return ti.subVectors(n,e),Ai.subVectors(t,e),ti.cross(Ai).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ti.subVectors(this.c,this.b),Ai.subVectors(this.a,this.b),ti.cross(Ai).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;Ws.subVectors(i,n),Vs.subVectors(r,n),oh.subVectors(t,n);let l=Ws.dot(oh),c=Vs.dot(oh);if(l<=0&&c<=0)return e.copy(n);lh.subVectors(t,i);let h=Ws.dot(lh),f=Vs.dot(lh);if(h>=0&&f<=h)return e.copy(i);let u=l*f-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(Ws,a);ch.subVectors(t,r);let d=Ws.dot(ch),p=Vs.dot(ch);if(p>=0&&d<=p)return e.copy(r);let g=d*c-l*p;if(g<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(Vs,o);let x=h*p-d*f;if(x<=0&&f-h>=0&&d-p>=0)return xu.subVectors(r,i),o=(f-h)/(f-h+(d-p)),e.copy(i).addScaledVector(xu,o);let m=1/(x+g+u);return a=g*m,o=u*m,e.copy(n).addScaledVector(Ws,a).addScaledVector(Vs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},mi=class{constructor(t=new U(1/0,1/0,1/0),e=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(ei.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(ei.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=ei.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,ei):ei.fromBufferAttribute(r,a),ei.applyMatrix4(t.matrixWorld),this.expandByPoint(ei);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ja.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ja.copy(n.boundingBox)),ja.applyMatrix4(t.matrixWorld),this.union(ja)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,ei),ei.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Lr),Qa.subVectors(this.max,Lr),Xs.subVectors(t.a,Lr),Ys.subVectors(t.b,Lr),qs.subVectors(t.c,Lr),Qi.subVectors(Ys,Xs),ts.subVectors(qs,Ys),Ms.subVectors(Xs,qs);let e=[0,-Qi.z,Qi.y,0,-ts.z,ts.y,0,-Ms.z,Ms.y,Qi.z,0,-Qi.x,ts.z,0,-ts.x,Ms.z,0,-Ms.x,-Qi.y,Qi.x,0,-ts.y,ts.x,0,-Ms.y,Ms.x,0];return!dh(e,Xs,Ys,qs,Qa)||(e=[1,0,0,0,1,0,0,0,1],!dh(e,Xs,Ys,qs,Qa))?!1:(to.crossVectors(Qi,ts),e=[to.x,to.y,to.z],dh(e,Xs,Ys,qs,Qa))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ei).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ei).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ci[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ci[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ci[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ci[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ci[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ci[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ci[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ci[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ci),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Ci=[new U,new U,new U,new U,new U,new U,new U,new U],ei=new U,ja=new mi,Xs=new U,Ys=new U,qs=new U,Qi=new U,ts=new U,Ms=new U,Lr=new U,Qa=new U,to=new U,bs=new U;function dh(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){bs.fromArray(s,r);let o=i.x*Math.abs(bs.x)+i.y*Math.abs(bs.y)+i.z*Math.abs(bs.z),l=t.dot(bs),c=e.dot(bs),h=n.dot(bs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var qe=new U,eo=new Lt,Up=0,Be=class extends pi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Up++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=h0,this.updateRanges=[],this.gpuType=Zn,this.version=0,this._normalizationScale=t!==void 0?Kh(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)eo.fromBufferAttribute(this,e),eo.applyMatrix3(t),this.setXY(e,eo.x,eo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.applyMatrix3(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.applyMatrix4(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.applyNormalMatrix(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.transformDirection(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Ep(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Ap(t,this.array)}};var Xr=class extends Be{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Yr=class extends Be{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ee=class extends Be{constructor(t,e,n){super(new Float32Array(t),e,n)}},Bp=new mi,Nr=new U,ph=new U,gi=class{constructor(t=new U,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Bp.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Nr.subVectors(t,this.center);let e=Nr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Nr,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ph.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Nr.copy(t.center).add(ph)),this.expandByPoint(Nr.copy(t.center).sub(ph))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},kp=0,Yn=new de,mh=new on,Ks=new U,Dn=new mi,Dr=new mi,sn=new U,Ee=class s extends pi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:kp++}),this.uuid=ba(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Sp(t)?Yr:Xr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Wt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Yn.makeRotationFromQuaternion(t),this.applyMatrix4(Yn),this}rotateX(t){return Yn.makeRotationX(t),this.applyMatrix4(Yn),this}rotateY(t){return Yn.makeRotationY(t),this.applyMatrix4(Yn),this}rotateZ(t){return Yn.makeRotationZ(t),this.applyMatrix4(Yn),this}translate(t,e,n){return Yn.makeTranslation(t,e,n),this.applyMatrix4(Yn),this}scale(t,e,n){return Yn.makeScale(t,e,n),this.applyMatrix4(Yn),this}lookAt(t){return mh.lookAt(t),mh.updateMatrix(),this.applyMatrix4(mh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ks).negate(),this.translate(Ks.x,Ks.y,Ks.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ee(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&zt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new mi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Gt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];Dn.setFromBufferAttribute(r),this.morphTargetsRelative?(sn.addVectors(this.boundingBox.min,Dn.min),this.boundingBox.expandByPoint(sn),sn.addVectors(this.boundingBox.max,Dn.max),this.boundingBox.expandByPoint(sn)):(this.boundingBox.expandByPoint(Dn.min),this.boundingBox.expandByPoint(Dn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Gt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Gt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(t){let n=this.boundingSphere.center;if(Dn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Dr.setFromBufferAttribute(o),this.morphTargetsRelative?(sn.addVectors(Dn.min,Dr.min),Dn.expandByPoint(sn),sn.addVectors(Dn.max,Dr.max),Dn.expandByPoint(sn)):(Dn.expandByPoint(Dr.min),Dn.expandByPoint(Dr.max))}Dn.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)sn.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(sn));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)sn.fromBufferAttribute(o,c),l&&(Ks.fromBufferAttribute(t,c),sn.add(Ks)),i=Math.max(i,n.distanceToSquared(sn))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Gt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Gt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Be(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let P=0;P<n.count;P++)o[P]=new U,l[P]=new U;let h=new U,f=new U,u=new U,d=new Lt,p=new Lt,g=new Lt,x=new U,m=new U;function _(P,R,C){c[P]=c[R]=c[C]=1,h.fromBufferAttribute(n,P),f.fromBufferAttribute(n,R),u.fromBufferAttribute(n,C),d.fromBufferAttribute(r,P),p.fromBufferAttribute(r,R),g.fromBufferAttribute(r,C),f.sub(h),u.sub(h),p.sub(d),g.sub(d);let D=1/(p.x*g.y-g.x*p.y);isFinite(D)&&(x.copy(f).multiplyScalar(g.y).addScaledVector(u,-p.y).multiplyScalar(D),m.copy(u).multiplyScalar(p.x).addScaledVector(f,-g.x).multiplyScalar(D),o[P].add(x),o[R].add(x),o[C].add(x),l[P].add(m),l[R].add(m),l[C].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let P=0,R=v.length;P<R;++P){let C=v[P],D=C.start,F=C.count;for(let I=D,H=D+F;I<H;I+=3)_(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let y=new U,b=new U,w=new U,M=new U;function T(P){w.fromBufferAttribute(i,P),M.copy(w);let R=o[P];y.copy(R),y.sub(w.multiplyScalar(w.dot(R))).normalize(),b.crossVectors(M,R);let D=b.dot(l[P])<0?-1:1;a.setXYZW(P,y.x,y.y,y.z,D)}for(let P=0,R=n.count;P<R;++P)c[P]&&T(P);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Be(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let i=new U,r=new U,a=new U,o=new U,l=new U,c=new U,h=new U,f=new U;if(t)for(let u=0,d=t.count;u<d;u+=3){let p=t.getX(u+0),g=t.getX(u+1),x=t.getX(u+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,g),a.fromBufferAttribute(e,x),h.subVectors(a,r),f.subVectors(i,r),h.cross(f),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,x),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(x,c.x,c.y,c.z)}else for(let u=0,d=e.count;u<d;u+=3)i.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),f.subVectors(i,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)sn.fromBufferAttribute(t,e),sn.normalize(),t.setXYZ(e,sn.x,sn.y,sn.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,f=o.normalized,u=new c.constructor(l.length*h),d=0,p=0;for(let g=0,x=l.length;g<x;g++){o.isInterleavedBufferAttribute?d=l[g]*o.data.stride+o.offset:d=l[g]*h;for(let m=0;m<h;m++)u[p++]=c[d++]}return new Be(u,h,f)}if(this.index===null)return zt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,f=c.length;h<f;h++){let u=c[h],d=t(u,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){let d=c[f];h.push(d.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],f=r[c];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var gh=new U,Hp=new U,Gp=new Wt,zn=class{constructor(t=new U(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=gh.subVectors(n,e).cross(Hp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(gh),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Gp.getNormalMatrix(t),i=this.coplanarPoint(gh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Wp=0,xi=class extends pi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Wp++}),this.uuid=ba(),this.name="",this.type="Material",this.blending=ur,this.side=ii,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Nh,this.blendDst=Dh,this.blendEquation=ki,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ft(0,0,0),this.blendAlpha=0,this.depthFunc=tr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=s0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=bo,this.stencilZFail=bo,this.stencilZPass=bo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){zt(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){zt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new ft().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new zn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Lt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Lt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Ii=new U,xh=new U,no=new U,io=new U,ar=class{constructor(t=new U,e=new U(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ii)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ii.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ii.copy(this.origin).addScaledVector(this.direction,e),Ii.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){xh.copy(t).add(e).multiplyScalar(.5),no.copy(e).sub(t).normalize(),io.copy(this.origin).sub(xh);let r=t.distanceTo(e)*.5,a=-this.direction.dot(no),o=io.dot(this.direction),l=-io.dot(no),c=io.lengthSq(),h=Math.abs(1-a*a),f,u,d,p;if(h>0)if(f=a*l-o,u=a*o-l,p=r*h,f>=0)if(u>=-p)if(u<=p){let g=1/h;f*=g,u*=g,d=f*(f+a*u+2*o)+u*(a*f+u+2*l)+c}else u=r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u<=-p?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c):u<=p?(f=0,u=Math.min(Math.max(-r,-l),r),d=u*(u+2*l)+c):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),i&&i.copy(xh).addScaledVector(no,u),d}intersectSphere(t,e){if(t.radius<0)return null;Ii.subVectors(t.center,this.origin);let n=Ii.dot(this.direction),i=Ii.dot(Ii)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,i=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,i=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),f>=0?(o=(t.min.z-u.z)*f,l=(t.max.z-u.z)*f):(o=(t.max.z-u.z)*f,l=(t.min.z-u.z)*f),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Ii)!==null}intersectTriangle(t,e,n,i,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,f=t.x-a.x,u=t.y-a.y,d=t.z-a.z,p=e.x-a.x,g=e.y-a.y,x=e.z-a.z,m=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(l),b=Math.abs(c),w=Math.abs(h),M,T,P,R,C,D,F,I,H,G,B,V;if(y>=b&&y>=w?(P=l,D=f,H=p,V=m,l>=0?(M=c,T=h,R=u,C=d,F=g,I=x,G=_,B=v):(M=h,T=c,R=d,C=u,F=x,I=g,G=v,B=_)):b>=w?(P=c,D=u,H=g,V=_,c>=0?(M=h,T=l,R=d,C=f,F=x,I=p,G=v,B=m):(M=l,T=h,R=f,C=d,F=p,I=x,G=m,B=v)):(P=h,D=d,H=x,V=v,h>=0?(M=l,T=c,R=f,C=u,F=p,I=g,G=m,B=_):(M=c,T=l,R=u,C=f,F=g,I=p,G=_,B=m)),P===0)return null;let X=M/P,$=T/P,et=1/P,Mt=R-X*D,Ht=C-$*D,Q=F-X*H,xt=I-$*H,St=G-X*V,Nt=B-$*V,_t=St*xt-Nt*Q,qt=Mt*Nt-Ht*St,Xe=Q*Ht-xt*Mt;if(i){if(_t<0||qt<0||Xe<0)return null}else if((_t<0||qt<0||Xe<0)&&(_t>0||qt>0||Xe>0))return null;let Ft=_t+qt+Xe;if(Ft===0)return null;let xe=et*(_t*D+qt*H+Xe*V);return(Ft>0?xe<0:xe>0)?null:this.at(xe/Ft,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Di=class extends xi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ft(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ni,this.combine=zh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},_u=new de,Ss=new ar,so=new gi,vu=new U,ro=new U,ao=new U,oo=new U,_h=new U,lo=new U,yu=new U,co=new U,ye=class extends on{constructor(t=new Ee,e=new Di){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(r&&o){lo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],f=r[l];h!==0&&(_h.fromBufferAttribute(f,t),a?lo.addScaledVector(_h,h):lo.addScaledVector(_h.sub(e),h))}e.add(lo)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),so.copy(n.boundingSphere),so.applyMatrix4(r),Ss.copy(t.ray).recast(t.near),!(so.containsPoint(Ss.origin)===!1&&(Ss.intersectSphere(so,vu)===null||Ss.origin.distanceToSquared(vu)>(t.far-t.near)**2))&&(_u.copy(r).invert(),Ss.copy(t.ray).applyMatrix4(_u),!(n.boundingBox!==null&&Ss.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ss)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,g=u.length;p<g;p++){let x=u[p],m=a[x.materialIndex],_=Math.max(x.start,d.start),v=Math.min(o.count,Math.min(x.start+x.count,d.start+d.count));for(let y=_,b=v;y<b;y+=3){let w=o.getX(y),M=o.getX(y+1),T=o.getX(y+2);i=ho(this,m,t,n,c,h,f,w,M,T),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=x.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),g=Math.min(o.count,d.start+d.count);for(let x=p,m=g;x<m;x+=3){let _=o.getX(x),v=o.getX(x+1),y=o.getX(x+2);i=ho(this,a,t,n,c,h,f,_,v,y),i&&(i.faceIndex=Math.floor(x/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,g=u.length;p<g;p++){let x=u[p],m=a[x.materialIndex],_=Math.max(x.start,d.start),v=Math.min(l.count,Math.min(x.start+x.count,d.start+d.count));for(let y=_,b=v;y<b;y+=3){let w=y,M=y+1,T=y+2;i=ho(this,m,t,n,c,h,f,w,M,T),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=x.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),g=Math.min(l.count,d.start+d.count);for(let x=p,m=g;x<m;x+=3){let _=x,v=x+1,y=x+2;i=ho(this,a,t,n,c,h,f,_,v,y),i&&(i.faceIndex=Math.floor(x/3),e.push(i))}}}};function Vp(s,t,e,n,i,r,a,o){let l;if(t.side===dn?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===ii,o),l===null)return null;co.copy(o),co.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(co);return c<e.near||c>e.far?null:{distance:c,point:co.clone(),object:s}}function ho(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,ro),s.getVertexPosition(l,ao),s.getVertexPosition(c,oo);let h=Vp(s,t,e,n,ro,ao,oo,yu);if(h){let f=new U;ns.getBarycoord(yu,ro,ao,oo,f),i&&(h.uv=ns.getInterpolatedAttribute(i,o,l,c,f,new Lt)),r&&(h.uv1=ns.getInterpolatedAttribute(r,o,l,c,f,new Lt)),a&&(h.normal=ns.getInterpolatedAttribute(a,o,l,c,f,new U),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new U,materialIndex:0};ns.getNormal(ro,ao,oo,u.normal),h.face=u,h.barycoord=f}return h}var zi=class extends An{constructor(t=null,e=1,n=1,i,r,a,o,l,c=an,h=an,f,u){super(null,a,o,l,c,h,i,r,f,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ss=class extends Be{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Zs=new de,Mu=new de,fo=[],bu=new mi,Xp=new de,zr=new ye,Fr=new gi,or=class extends ye{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ss(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Xp)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new mi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Zs),bu.copy(t.boundingBox).applyMatrix4(Zs),this.boundingBox.union(bu)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new gi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Zs),Fr.copy(t.boundingSphere).applyMatrix4(Zs),this.boundingSphere.union(Fr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(zr.geometry=this.geometry,zr.material=this.material,zr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Fr.copy(this.boundingSphere),Fr.applyMatrix4(n),t.ray.intersectsSphere(Fr)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Zs),Mu.multiplyMatrices(n,Zs),zr.matrixWorld=Mu,zr.raycast(t,fo);for(let a=0,o=fo.length;a<o;a++){let l=fo[a];l.instanceId=r,l.object=this,e.push(l)}fo.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new ss(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new zi(new Float32Array(i*this.count),i,this.count,mr,Zn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ws=new gi,Yp=new Lt(.5,.5),uo=new U,rs=class{constructor(t=new zn,e=new zn,n=new zn,i=new zn,r=new zn,a=new zn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=qn,n=!1){let i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],f=r[5],u=r[6],d=r[7],p=r[8],g=r[9],x=r[10],m=r[11],_=r[12],v=r[13],y=r[14],b=r[15];if(i[0].setComponents(c-a,d-h,m-p,b-_).normalize(),i[1].setComponents(c+a,d+h,m+p,b+_).normalize(),i[2].setComponents(c+o,d+f,m+g,b+v).normalize(),i[3].setComponents(c-o,d-f,m-g,b-v).normalize(),n)i[4].setComponents(l,u,x,y).normalize(),i[5].setComponents(c-l,d-u,m-x,b-y).normalize();else if(i[4].setComponents(c-l,d-u,m-x,b-y).normalize(),e===qn)i[5].setComponents(c+l,d+u,m+x,b+y).normalize();else if(e===er)i[5].setComponents(l,u,x,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ws.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ws.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ws)}intersectsSprite(t){ws.center.set(0,0,0);let e=Yp.distanceTo(t.center);return ws.radius=.7071067811865476+e,ws.applyMatrix4(t.matrixWorld),this.intersectsSphere(ws)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(uo.x=i.normal.x>0?t.max.x:t.min.x,uo.y=i.normal.y>0?t.max.y:t.min.y,uo.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(uo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Su=new de,Fo=class s{constructor(){this.coordinateSystem=qn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let r=e[i];Su.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new rs),n[i].setFromProjectionMatrix(Su,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new rs),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new s().copy(this)}};var Oo=class extends xi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ft(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Uo=new U,Bo=new U,wu=new de,Or=new ar,po=new gi,vh=new U,Tu=new U,ko=class extends on{constructor(t=new Ee,e=new Oo){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)Uo.fromBufferAttribute(e,i-1),Bo.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=Uo.distanceTo(Bo);t.setAttribute("lineDistance",new ee(n,1))}else zt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),po.copy(n.boundingSphere),po.applyMatrix4(i),po.radius+=r,t.ray.intersectsSphere(po)===!1)return;wu.copy(i).invert(),Or.copy(t.ray).applyMatrix4(wu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let d=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let g=d,x=p-1;g<x;g+=c){let m=h.getX(g),_=h.getX(g+1),v=mo(this,t,Or,l,m,_,g);v&&e.push(v)}if(this.isLineLoop){let g=h.getX(p-1),x=h.getX(d),m=mo(this,t,Or,l,g,x,p-1);m&&e.push(m)}}else{let d=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let g=d,x=p-1;g<x;g+=c){let m=mo(this,t,Or,l,g,g+1,g);m&&e.push(m)}if(this.isLineLoop){let g=mo(this,t,Or,l,p-1,d,p-1);g&&e.push(g)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function mo(s,t,e,n,i,r,a){let o=s.geometry.attributes.position;if(Uo.fromBufferAttribute(o,i),Bo.fromBufferAttribute(o,r),e.distanceSqToSegment(Uo,Bo,vh,Tu)>n)return;vh.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(vh);if(!(c<t.near||c>t.far))return{distance:c,point:Tu.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var Eu=new U,Au=new U,qr=class extends ko{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)Eu.fromBufferAttribute(e,i),Au.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Eu.distanceTo(Au);t.setAttribute("lineDistance",new ee(n,1))}else zt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Ho=class extends xi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ft(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Ru=new de,Th=new ar,go=new gi,xo=new U,Kr=class extends on{constructor(t=new Ee,e=new Ho){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),go.copy(n.boundingSphere),go.applyMatrix4(i),go.radius+=r,t.ray.intersectsSphere(go)===!1)return;Ru.copy(i).invert(),Th.copy(t.ray).applyMatrix4(Ru);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,f=n.attributes.position;if(c!==null){let u=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let p=u,g=d;p<g;p++){let x=c.getX(p);xo.fromBufferAttribute(f,x),Cu(xo,x,l,i,t,e,this)}}else{let u=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let p=u,g=d;p<g;p++)xo.fromBufferAttribute(f,p),Cu(xo,p,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Cu(s,t,e,n,i,r,a){let o=Th.distanceSqToPoint(s);if(o<e){let l=new U;Th.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Zr=class extends An{constructor(t=[],e=Is,n,i,r,a,o,l,c,h){super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Es=class extends An{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Fi=class extends An{constructor(t,e,n=si,i,r,a,o=an,l=an,c,h=Li,f=1){if(h!==Li&&h!==Hi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:f};super(u,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ir(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Jr=class extends Fi{constructor(t,e=si,n=Is,i,r,a=an,o=an,l,c=Li){let h={width:t,height:t,depth:1},f=[h,h,h,h,h,h];super(t,t,e,n,i,r,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},$r=class extends An{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},as=class s extends Ee{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],f=[],u=0,d=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,i,a,2),p("x","z","y",1,-1,t,n,-e,i,a,3),p("x","y","z",1,-1,t,e,n,i,r,4),p("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new ee(c,3)),this.setAttribute("normal",new ee(h,3)),this.setAttribute("uv",new ee(f,2));function p(g,x,m,_,v,y,b,w,M,T,P){let R=y/M,C=b/T,D=y/2,F=b/2,I=w/2,H=M+1,G=T+1,B=0,V=0,X=new U;for(let $=0;$<G;$++){let et=$*C-F;for(let Mt=0;Mt<H;Mt++){let Ht=Mt*R-D;X[g]=Ht*_,X[x]=et*v,X[m]=I,c.push(X.x,X.y,X.z),X[g]=0,X[x]=0,X[m]=w>0?1:-1,h.push(X.x,X.y,X.z),f.push(Mt/M),f.push(1-$/T),B+=1}}for(let $=0;$<T;$++)for(let et=0;et<M;et++){let Mt=u+et+H*$,Ht=u+et+H*($+1),Q=u+(et+1)+H*($+1),xt=u+(et+1)+H*$;l.push(Mt,Ht,xt),l.push(Ht,Q,xt),V+=6}o.addGroup(d,V,P),d+=V,u+=B}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var jr=class s extends Ee{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new U,h=new Lt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let f=0,u=3;f<=e;f++,u+=3){let d=n+f/e*i;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/t+1)/2,h.y=(a[u+1]/t+1)/2,l.push(h.x,h.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new ee(a,3)),this.setAttribute("normal",new ee(o,3)),this.setAttribute("uv",new ee(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Qr=class s extends Ee{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],f=[],u=[],d=[],p=0,g=[],x=n/2,m=0;_(),a===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new ee(f,3)),this.setAttribute("normal",new ee(u,3)),this.setAttribute("uv",new ee(d,2));function _(){let y=new U,b=new U,w=0,M=(e-t)/n;for(let T=0;T<=r;T++){let P=[],R=T/r,C=R*(e-t)+t;for(let D=0;D<=i;D++){let F=D/i,I=F*l+o,H=Math.sin(I),G=Math.cos(I);b.x=C*H,b.y=-R*n+x,b.z=C*G,f.push(b.x,b.y,b.z),y.set(H,M,G).normalize(),u.push(y.x,y.y,y.z),d.push(F,1-R),P.push(p++)}g.push(P)}for(let T=0;T<i;T++)for(let P=0;P<r;P++){let R=g[P][T],C=g[P+1][T],D=g[P+1][T+1],F=g[P][T+1];(t>0||P!==0)&&(h.push(R,C,F),w+=3),(e>0||P!==r-1)&&(h.push(C,D,F),w+=3)}c.addGroup(m,w,0),m+=w}function v(y){let b=p,w=new Lt,M=new U,T=0,P=y===!0?t:e,R=y===!0?1:-1;for(let D=1;D<=i;D++)f.push(0,x*R,0),u.push(0,R,0),d.push(.5,.5),p++;let C=p;for(let D=0;D<=i;D++){let I=D/i*l+o,H=Math.cos(I),G=Math.sin(I);M.x=P*G,M.y=x*R,M.z=P*H,f.push(M.x,M.y,M.z),u.push(0,R,0),w.x=H*.5+.5,w.y=G*.5*R+.5,d.push(w.x,w.y),p++}for(let D=0;D<i;D++){let F=b+D,I=C+D;y===!0?h.push(I,I+1,F):h.push(I+1,I,F),T+=3}c.addGroup(m,T,y===!0?1:2),m+=T}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Oi=class s extends Ee{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,f=t/o,u=e/l,d=[],p=[],g=[],x=[];for(let m=0;m<h;m++){let _=m*u-a;for(let v=0;v<c;v++){let y=v*f-r;p.push(y,-_,0),g.push(0,0,1),x.push(v/o),x.push(1-m/l)}}for(let m=0;m<l;m++)for(let _=0;_<o;_++){let v=_+c*m,y=_+c*(m+1),b=_+1+c*(m+1),w=_+1+c*m;d.push(v,y,w),d.push(y,b,w)}this.setIndex(d),this.setAttribute("position",new ee(p,3)),this.setAttribute("normal",new ee(g,3)),this.setAttribute("uv",new ee(x,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var As=class s extends Ee{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],f=new U,u=new U,d=[],p=[],g=[],x=[];for(let m=0;m<=n;m++){let _=[],v=m/n,y=a+v*o,b=t*Math.cos(y),w=Math.sqrt(t*t-b*b),M=0;m===0&&a===0?M=.5/e:m===n&&l===Math.PI&&(M=-.5/e);for(let T=0;T<=e;T++){let P=T/e,R=i+P*r;f.x=-w*Math.cos(R),f.y=b,f.z=w*Math.sin(R),p.push(f.x,f.y,f.z),u.copy(f).normalize(),g.push(u.x,u.y,u.z),x.push(P+M,1-v),_.push(c++)}h.push(_)}for(let m=0;m<n;m++)for(let _=0;_<e;_++){let v=h[m][_+1],y=h[m][_],b=h[m+1][_],w=h[m+1][_+1];(m!==0||a>0)&&d.push(v,y,w),(m!==n-1||l<Math.PI)&&d.push(y,b,w)}this.setIndex(d),this.setAttribute("position",new ee(p,3)),this.setAttribute("normal",new ee(g,3)),this.setAttribute("uv",new ee(x,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Ls(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];if(Iu(i))i.isRenderTargetTexture?(zt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(Iu(i[0])){let r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function Mn(s){let t={};for(let e=0;e<s.length;e++){let n=Ls(s[e]);for(let i in n)t[i]=n[i]}return t}function Iu(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function qp(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Zh(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:te.workingColorSpace}var Wi={clone:Ls,merge:Mn},Kp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Zp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ge=class extends xi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Kp,this.fragmentShader=Zp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ls(t.uniforms),this.uniformsGroups=qp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new ft().setHex(i.value);break;case"v2":this.uniforms[n].value=new Lt().fromArray(i.value);break;case"v3":this.uniforms[n].value=new U().fromArray(i.value);break;case"v4":this.uniforms[n].value=new ve().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Wt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new de().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},lr=class extends ge{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},ni=class extends xi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ft(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ft(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Xl,this.normalScale=new Lt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ni,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Go=class extends xi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=n0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Wo=class extends xi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Js(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function _o(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var os=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Vo=class extends os{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:bh,endingEnd:bh}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case Sh:r=t,o=2*e-n;break;case wh:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Sh:a=t,l=2*n-e;break;case wh:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,d=this._weightNext,p=(n-e)/(i-e),g=p*p,x=g*p,m=-u*x+2*u*g-u*p,_=(1+u)*x+(-1.5-2*u)*g+(-.5+u)*p+1,v=(-1-d)*x+(1.5+d)*g+.5*p,y=d*x-d*g;for(let b=0;b!==o;++b)r[b]=m*a[h+b]+_*a[c+b]+v*a[l+b]+y*a[f+b];return r}},Xo=class extends os{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),f=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*f+a[l+u]*h;return r}},Yo=class extends os{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},qo=class extends os{interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,f=this.outTangents;if(!h||!f){let p=(n-e)/(i-e),g=1-p;for(let x=0;x!==o;++x)r[x]=a[c+x]*g+a[l+x]*p;return r}let u=o*2,d=t-1;for(let p=0;p!==o;++p){let g=a[c+p],x=a[l+p],m=d*u+p*2,_=f[m],v=f[m+1],y=t*u+p*2,b=h[y],w=h[y+1],M=$p(n,e,_,b,i);r[p]=x0(M,g,v,w,x)}return r}};function x0(s,t,e,n,i){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*n+s*s*s*i}function Jp(s,t,e,n,i){let r=1-s;return 3*r*r*(e-t)+6*r*s*(n-e)+3*s*s*(i-n)}function $p(s,t,e,n,i){let r=(s-t)/(i-t);for(let a=0;a<8;a++){let o=x0(r,t,e,n,i)-s;if(Math.abs(o)<1e-10)break;let l=Jp(r,t,e,n,i);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Fn=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Js(e,this.TimeBufferType),this.values=Js(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Js(t.times,Array),values:Js(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),_o(t.settings)&&(n.settings={inTangents:Js(t.settings.inTangents,Array),outTangents:Js(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Yo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Xo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Vo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new qo(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Br:e=this.InterpolantFactoryMethodDiscrete;break;case Po:e=this.InterpolantFactoryMethodLinear;break;case Mo:e=this.InterpolantFactoryMethodSmooth;break;case Mh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return zt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Br;case this.InterpolantFactoryMethodLinear:return Po;case this.InterpolantFactoryMethodSmooth:return Mo;case this.InterpolantFactoryMethodBezier:return Mh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t;_o(this.settings)&&(Pu(this.settings.inTangents,t),Pu(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;_o(this.settings)&&(Lu(this.settings.inTangents,t),Lu(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Gt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Gt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Gt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Gt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&wp(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){Gt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Mo,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let f=o*n,u=f-n,d=f+n;for(let p=0;p!==n;++p){let g=e[f+p];if(g!==e[u+p]||g!==e[d+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let f=o*n,u=a*n;for(let d=0;d!==n;++d)e[u+d]=e[f+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,_o(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function Pu(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]+=t}function Lu(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]*=t}Fn.prototype.ValueTypeName="";Fn.prototype.TimeBufferType=Float32Array;Fn.prototype.ValueBufferType=Float32Array;Fn.prototype.DefaultInterpolation=Po;var ls=class extends Fn{constructor(t,e,n){super(t,e,n)}};ls.prototype.ValueTypeName="bool";ls.prototype.ValueBufferType=Array;ls.prototype.DefaultInterpolation=Br;ls.prototype.InterpolantFactoryMethodLinear=void 0;ls.prototype.InterpolantFactoryMethodSmooth=void 0;var Ko=class extends Fn{constructor(t,e,n,i){super(t,e,n,i)}};Ko.prototype.ValueTypeName="color";var Zo=class extends Fn{constructor(t,e,n,i){super(t,e,n,i)}};Zo.prototype.ValueTypeName="number";var Jo=class extends os{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)Kn.slerpFlat(r,0,a,c-o,a,c,l);return r}},ta=class extends Fn{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Jo(this.times,this.values,this.getValueSize(),t)}};ta.prototype.ValueTypeName="quaternion";ta.prototype.InterpolantFactoryMethodSmooth=void 0;var cs=class extends Fn{constructor(t,e,n){super(t,e,n)}};cs.prototype.ValueTypeName="string";cs.prototype.ValueBufferType=Array;cs.prototype.DefaultInterpolation=Br;cs.prototype.InterpolantFactoryMethodLinear=void 0;cs.prototype.InterpolantFactoryMethodSmooth=void 0;var $o=class extends Fn{constructor(t,e,n,i){super(t,e,n,i)}};$o.prototype.ValueTypeName="vector";var jo=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){let f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){let d=c[f],p=c[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},_0=new jo,Qo=class{constructor(t){this.manager=t!==void 0?t:_0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Qo.DEFAULT_MATERIAL_NAME="__DEFAULT";var cr=class extends on{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new ft(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},ea=class extends cr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(on.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ft(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},yh=new de,Nu=new U,Du=new U,na=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Lt(512,512),this.mapType=yn,this.map=null,this.mapPass=null,this.matrix=new de,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new rs,this._frameExtents=new Lt(1,1),this._viewportCount=1,this._viewports=[new ve(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Nu.setFromMatrixPosition(t.matrixWorld),e.position.copy(Nu),Du.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Du),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){yh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(yh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;t.coordinateSystem===er||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(yh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},vo=new U,yo=new Kn,ui=new U,ia=class extends on{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new de,this.projectionMatrix=new de,this.projectionMatrixInverse=new de,this.coordinateSystem=qn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(vo,yo,ui),ui.x===1&&ui.y===1&&ui.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(vo,yo,ui.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(vo,yo,ui),ui.x===1&&ui.y===1&&ui.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(vo,yo,ui.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},es=new U,zu=new Lt,Fu=new Lt,rn=class extends ia{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Lo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(jc*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Lo*2*Math.atan(Math.tan(jc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){es.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(es.x,es.y).multiplyScalar(-t/es.z),es.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(es.x,es.y).multiplyScalar(-t/es.z)}getViewSize(t,e){return this.getViewBounds(t,zu,Fu),e.subVectors(Fu,zu)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(jc*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Eh=class extends na{constructor(){super(new rn(90,1,.5,500)),this.isPointLightShadow=!0}},sa=class extends cr{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Eh}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Rs=class extends ia{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Ah=class extends na{constructor(){super(new Rs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ra=class extends cr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(on.DEFAULT_UP),this.updateMatrix(),this.target=new on,this.shadow=new Ah}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var $s=-90,js=1,hr=class extends on{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new rn($s,js,t,e);i.layers=this.layers,this.add(i);let r=new rn($s,js,t,e);r.layers=this.layers,this.add(r);let a=new rn($s,js,t,e);a.layers=this.layers,this.add(a);let o=new rn($s,js,t,e);o.layers=this.layers,this.add(o);let l=new rn($s,js,t,e);l.layers=this.layers,this.add(l);let c=new rn($s,js,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===qn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===er)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let g=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let x=!1;t.isWebGLRenderer===!0?x=t.state.buffers.depth.getReversed():x=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,i),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=g,t.setRenderTarget(n,5,i),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(f,u,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},tl=class extends rn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},aa=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=jp.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function jp(){this._document.hidden===!1&&this.reset()}var Jh="\\[\\]\\.:\\/",Qp=new RegExp("["+Jh+"]","g"),$h="[^"+Jh+"]",tm="[^"+Jh.replace("\\.","")+"]",em=/((?:WC+[\/:])*)/.source.replace("WC",$h),nm=/(WCOD+)?/.source.replace("WCOD",tm),im=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",$h),sm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",$h),rm=new RegExp("^"+em+nm+im+sm+"$"),am=["material","materials","bones","map"],Rh=class{constructor(t,e,n){let i=n||Re.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Re=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Qp,"")}static parseTrackName(t){let e=rm.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);am.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){zt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Gt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Gt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Gt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Gt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Gt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Gt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Gt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;Gt("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){Gt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Gt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Re.Composite=Rh;Re.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Re.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Re.prototype.GetterByBindingType=[Re.prototype._getValue_direct,Re.prototype._getValue_array,Re.prototype._getValue_arrayElement,Re.prototype._getValue_toArray];Re.prototype.SetterByBindingTypeAndVersioning=[[Re.prototype._setValue_direct,Re.prototype._setValue_direct_setNeedsUpdate,Re.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Re.prototype._setValue_array,Re.prototype._setValue_array_setNeedsUpdate,Re.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Re.prototype._setValue_arrayElement,Re.prototype._setValue_arrayElement_setNeedsUpdate,Re.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Re.prototype._setValue_fromArray,Re.prototype._setValue_fromArray_setNeedsUpdate,Re.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Pv=new Float32Array(1);var sf=class sf{constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}};sf.prototype.isMatrix2=!0;var Ch=sf;function jh(s,t,e,n){let i=om(n);switch(e){case Hh:return s*t;case mr:return s*t/i.components*i.byteLength;case ul:return s*t/i.components*i.byteLength;case hs:return s*t*2/i.components*i.byteLength;case dl:return s*t*2/i.components*i.byteLength;case Gh:return s*t*3/i.components*i.byteLength;case ri:return s*t*4/i.components*i.byteLength;case pl:return s*t*4/i.components*i.byteLength;case ga:case xa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case _a:case va:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case gl:case _l:return Math.max(s,16)*Math.max(t,8)/4;case ml:case xl:return Math.max(s,8)*Math.max(t,8)/2;case vl:case yl:case bl:case Sl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Ml:case ya:case wl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Tl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case El:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Al:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Rl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Cl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Il:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Pl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Ll:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Nl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Dl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case zl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Fl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Ol:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Ul:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Bl:case kl:case Hl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Gl:case Wl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Ma:case Vl:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function om(s){switch(s){case yn:case Oh:return{byteLength:1,components:1};case pr:case Uh:case Ke:return{byteLength:2,components:1};case hl:case fl:return{byteLength:2,components:4};case si:case cl:case Zn:return{byteLength:4,components:1};case Bh:case kh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?zt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function k0(){let s=null,t=!1,e=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function cm(s){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,f=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,l,c){let h=l.array,f=l.updateRanges;if(s.bindBuffer(c,o),f.length===0)s.bufferSubData(c,0,h);else{f.sort((d,p)=>d.start-p.start);let u=0;for(let d=1;d<f.length;d++){let p=f[u],g=f[d];g.start<=p.start+p.count+1?p.count=Math.max(p.count,g.start+g.count-p.start):(++u,f[u]=g)}f.length=u+1;for(let d=0,p=f.length;d<p;d++){let g=f[d];s.bufferSubData(c,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var hm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,fm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,um=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,dm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,pm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,mm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,gm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,xm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,_m=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,vm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ym=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Mm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Sm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,wm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Tm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Em=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Am=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Rm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Cm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Im=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Pm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Lm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Nm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Dm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,zm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Fm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Om=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Um=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Bm="gl_FragColor = linearToOutputTexel( gl_FragColor );",km=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Hm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Gm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Wm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Vm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Xm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ym=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,qm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Km=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Zm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Jm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,$m=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,jm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Qm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,tg=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,eg=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,ng=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ig=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,sg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,rg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ag=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,og=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,cg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,hg=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,fg=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,ug=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,dg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,pg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,mg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,gg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,xg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,_g=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,vg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Mg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,bg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Sg=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,wg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Tg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Eg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ag=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Rg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Cg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ig=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Pg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Lg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ng=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Dg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,zg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Fg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Og=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ug=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Bg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,kg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Hg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Gg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Wg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Vg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Xg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Yg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,qg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Kg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Zg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Jg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,$g=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,jg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Qg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,tx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ex=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,nx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,ix=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,sx=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,rx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ax=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ox=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,lx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,cx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,hx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ux=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,px=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,gx=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,xx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,_x=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,vx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,yx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mx=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,bx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Sx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,wx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ex=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ax=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Rx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Cx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Ix=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Px=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Lx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Nx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Dx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zx=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Fx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ox=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Ux=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Bx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,kx=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Hx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Gx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Jt={alphahash_fragment:hm,alphahash_pars_fragment:fm,alphamap_fragment:um,alphamap_pars_fragment:dm,alphatest_fragment:pm,alphatest_pars_fragment:mm,aomap_fragment:gm,aomap_pars_fragment:xm,batching_pars_vertex:_m,batching_vertex:vm,begin_vertex:ym,beginnormal_vertex:Mm,bsdfs:bm,iridescence_fragment:Sm,bumpmap_pars_fragment:wm,clipping_planes_fragment:Tm,clipping_planes_pars_fragment:Em,clipping_planes_pars_vertex:Am,clipping_planes_vertex:Rm,color_fragment:Cm,color_pars_fragment:Im,color_pars_vertex:Pm,color_vertex:Lm,common:Nm,defaultnormal_vertex:Dm,displacementmap_pars_vertex:zm,displacementmap_vertex:Fm,emissivemap_fragment:Om,emissivemap_pars_fragment:Um,colorspace_fragment:Bm,colorspace_pars_fragment:km,envmap_fragment:Hm,envmap_common_pars_fragment:Gm,envmap_pars_fragment:Wm,envmap_pars_vertex:Vm,envmap_physical_pars_fragment:eg,envmap_vertex:Xm,fog_vertex:Ym,fog_pars_vertex:qm,fog_fragment:Km,fog_pars_fragment:Zm,gradientmap_pars_fragment:Jm,lightmap_pars_fragment:$m,lights_lambert_fragment:jm,lights_lambert_pars_fragment:Qm,lights_pars_begin:tg,lights_toon_fragment:ng,lights_toon_pars_fragment:ig,lights_phong_fragment:sg,lights_phong_pars_fragment:rg,lights_physical_fragment:ag,lights_physical_pars_fragment:og,lights_fragment_begin:lg,lights_fragment_maps:cg,lights_fragment_end:hg,lightprobes_pars_fragment:fg,logdepthbuf_fragment:ug,logdepthbuf_pars_fragment:dg,logdepthbuf_pars_vertex:pg,logdepthbuf_vertex:mg,map_fragment:gg,map_pars_fragment:xg,map_particle_fragment:_g,map_particle_pars_fragment:vg,metalnessmap_fragment:yg,metalnessmap_pars_fragment:Mg,morphinstance_vertex:bg,morphcolor_vertex:Sg,morphnormal_vertex:wg,morphtarget_pars_vertex:Tg,morphtarget_vertex:Eg,normal_fragment_begin:Ag,normal_fragment_maps:Rg,normal_pars_fragment:Cg,normal_pars_vertex:Ig,normal_vertex:Pg,normalmap_pars_fragment:Lg,clearcoat_normal_fragment_begin:Ng,clearcoat_normal_fragment_maps:Dg,clearcoat_pars_fragment:zg,iridescence_pars_fragment:Fg,opaque_fragment:Og,packing:Ug,premultiplied_alpha_fragment:Bg,project_vertex:kg,dithering_fragment:Hg,dithering_pars_fragment:Gg,roughnessmap_fragment:Wg,roughnessmap_pars_fragment:Vg,shadowmap_pars_fragment:Xg,shadowmap_pars_vertex:Yg,shadowmap_vertex:qg,shadowmask_pars_fragment:Kg,skinbase_vertex:Zg,skinning_pars_vertex:Jg,skinning_vertex:$g,skinnormal_vertex:jg,specularmap_fragment:Qg,specularmap_pars_fragment:tx,tonemapping_fragment:ex,tonemapping_pars_fragment:nx,transmission_fragment:ix,transmission_pars_fragment:sx,uv_pars_fragment:rx,uv_pars_vertex:ax,uv_vertex:ox,worldpos_vertex:lx,background_vert:cx,background_frag:hx,backgroundCube_vert:fx,backgroundCube_frag:ux,cube_vert:dx,cube_frag:px,depth_vert:mx,depth_frag:gx,distance_vert:xx,distance_frag:_x,equirect_vert:vx,equirect_frag:yx,linedashed_vert:Mx,linedashed_frag:bx,meshbasic_vert:Sx,meshbasic_frag:wx,meshlambert_vert:Tx,meshlambert_frag:Ex,meshmatcap_vert:Ax,meshmatcap_frag:Rx,meshnormal_vert:Cx,meshnormal_frag:Ix,meshphong_vert:Px,meshphong_frag:Lx,meshphysical_vert:Nx,meshphysical_frag:Dx,meshtoon_vert:zx,meshtoon_frag:Fx,points_vert:Ox,points_frag:Ux,shadow_vert:Bx,shadow_frag:kx,sprite_vert:Hx,sprite_frag:Gx},gt={common:{diffuse:{value:new ft(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Wt}},envmap:{envMap:{value:null},envMapRotation:{value:new Wt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Wt},normalScale:{value:new Lt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ft(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new ft(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0},uvTransform:{value:new Wt}},sprite:{diffuse:{value:new ft(16777215)},opacity:{value:1},center:{value:new Lt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}}},yi={basic:{uniforms:Mn([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.fog]),vertexShader:Jt.meshbasic_vert,fragmentShader:Jt.meshbasic_frag},lambert:{uniforms:Mn([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new ft(0)},envMapIntensity:{value:1}}]),vertexShader:Jt.meshlambert_vert,fragmentShader:Jt.meshlambert_frag},phong:{uniforms:Mn([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new ft(0)},specular:{value:new ft(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphong_vert,fragmentShader:Jt.meshphong_frag},standard:{uniforms:Mn([gt.common,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.roughnessmap,gt.metalnessmap,gt.fog,gt.lights,{emissive:{value:new ft(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag},toon:{uniforms:Mn([gt.common,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.gradientmap,gt.fog,gt.lights,{emissive:{value:new ft(0)}}]),vertexShader:Jt.meshtoon_vert,fragmentShader:Jt.meshtoon_frag},matcap:{uniforms:Mn([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,{matcap:{value:null}}]),vertexShader:Jt.meshmatcap_vert,fragmentShader:Jt.meshmatcap_frag},points:{uniforms:Mn([gt.points,gt.fog]),vertexShader:Jt.points_vert,fragmentShader:Jt.points_frag},dashed:{uniforms:Mn([gt.common,gt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Jt.linedashed_vert,fragmentShader:Jt.linedashed_frag},depth:{uniforms:Mn([gt.common,gt.displacementmap]),vertexShader:Jt.depth_vert,fragmentShader:Jt.depth_frag},normal:{uniforms:Mn([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,{opacity:{value:1}}]),vertexShader:Jt.meshnormal_vert,fragmentShader:Jt.meshnormal_frag},sprite:{uniforms:Mn([gt.sprite,gt.fog]),vertexShader:Jt.sprite_vert,fragmentShader:Jt.sprite_frag},background:{uniforms:{uvTransform:{value:new Wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Jt.background_vert,fragmentShader:Jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Wt}},vertexShader:Jt.backgroundCube_vert,fragmentShader:Jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Jt.cube_vert,fragmentShader:Jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Jt.equirect_vert,fragmentShader:Jt.equirect_frag},distance:{uniforms:Mn([gt.common,gt.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Jt.distance_vert,fragmentShader:Jt.distance_frag},shadow:{uniforms:Mn([gt.lights,gt.fog,{color:{value:new ft(0)},opacity:{value:1}}]),vertexShader:Jt.shadow_vert,fragmentShader:Jt.shadow_frag}};yi.physical={uniforms:Mn([yi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Wt},clearcoatNormalScale:{value:new Lt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Wt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Wt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Wt},sheen:{value:0},sheenColor:{value:new ft(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Wt},transmissionSamplerSize:{value:new Lt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Wt},attenuationDistance:{value:0},attenuationColor:{value:new ft(0)},specularColor:{value:new ft(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Wt},anisotropyVector:{value:new Lt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Wt}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag};var Yl={r:0,b:0,g:0},Wx=new de,H0=new Wt;H0.set(-1,0,0,0,1,0,0,0,1);function Vx(s,t,e,n,i,r){let a=new ft(0),o=i===!0?0:1,l,c,h=null,f=0,u=null;function d(_){let v=_.isScene===!0?_.background:null;if(v&&v.isTexture){let y=_.backgroundBlurriness>0;v=t.get(v,y)}return v}function p(_){let v=!1,y=d(_);y===null?x(a,o):y&&y.isColor&&(x(y,1),v=!0);let b=s.xr.getEnvironmentBlendMode();b==="additive"?e.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||v)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function g(_,v){let y=d(v);y&&y.isCubeTexture?(c===void 0&&(c=new ye(new as(1,1,1),new ge({name:"BackgroundCubeMaterial",uniforms:Ls(yi.backgroundCube.uniforms),vertexShader:yi.backgroundCube.vertexShader,fragmentShader:yi.backgroundCube.fragmentShader,side:dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,w,M){this.matrixWorld.copyPosition(M.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Wx.makeRotationFromEuler(v.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(H0),c.material.toneMapped=te.getTransfer(y.colorSpace)!==pe,(h!==y||f!==y.version||u!==s.toneMapping)&&(c.material.needsUpdate=!0,h=y,f=y.version,u=s.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new ye(new Oi(2,2),new ge({name:"BackgroundMaterial",uniforms:Ls(yi.background.uniforms),vertexShader:yi.background.vertexShader,fragmentShader:yi.background.fragmentShader,side:ii,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=te.getTransfer(y.colorSpace)!==pe,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(h!==y||f!==y.version||u!==s.toneMapping)&&(l.material.needsUpdate=!0,h=y,f=y.version,u=s.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null))}function x(_,v){_.getRGB(Yl,Zh(s)),e.buffers.color.setClear(Yl.r,Yl.g,Yl.b,v,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,v=1){a.set(_),o=v,x(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(_){o=_,x(a,o)},render:p,addToRenderList:g,dispose:m}}function Xx(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null),r=i,a=!1;function o(C,D,F,I,H){let G=!1,B=f(C,I,F,D);r!==B&&(r=B,c(r.object)),G=d(C,I,F,H),G&&p(C,I,F,H),H!==null&&t.update(H,s.ELEMENT_ARRAY_BUFFER),(G||a)&&(a=!1,y(C,D,F,I),H!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function l(){return s.createVertexArray()}function c(C){return s.bindVertexArray(C)}function h(C){return s.deleteVertexArray(C)}function f(C,D,F,I){let H=I.wireframe===!0,G=n[D.id];G===void 0&&(G={},n[D.id]=G);let B=C.isInstancedMesh===!0?C.id:0,V=G[B];V===void 0&&(V={},G[B]=V);let X=V[F.id];X===void 0&&(X={},V[F.id]=X);let $=X[H];return $===void 0&&($=u(l()),X[H]=$),$}function u(C){let D=[],F=[],I=[];for(let H=0;H<e;H++)D[H]=0,F[H]=0,I[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:F,attributeDivisors:I,object:C,attributes:{},index:null}}function d(C,D,F,I){let H=r.attributes,G=D.attributes,B=0,V=F.getAttributes();for(let X in V)if(V[X].location>=0){let et=H[X],Mt=G[X];if(Mt===void 0&&(X==="instanceMatrix"&&C.instanceMatrix&&(Mt=C.instanceMatrix),X==="instanceColor"&&C.instanceColor&&(Mt=C.instanceColor)),et===void 0||et.attribute!==Mt||Mt&&et.data!==Mt.data)return!0;B++}return r.attributesNum!==B||r.index!==I}function p(C,D,F,I){let H={},G=D.attributes,B=0,V=F.getAttributes();for(let X in V)if(V[X].location>=0){let et=G[X];et===void 0&&(X==="instanceMatrix"&&C.instanceMatrix&&(et=C.instanceMatrix),X==="instanceColor"&&C.instanceColor&&(et=C.instanceColor));let Mt={};Mt.attribute=et,et&&et.data&&(Mt.data=et.data),H[X]=Mt,B++}r.attributes=H,r.attributesNum=B,r.index=I}function g(){let C=r.newAttributes;for(let D=0,F=C.length;D<F;D++)C[D]=0}function x(C){m(C,0)}function m(C,D){let F=r.newAttributes,I=r.enabledAttributes,H=r.attributeDivisors;F[C]=1,I[C]===0&&(s.enableVertexAttribArray(C),I[C]=1),H[C]!==D&&(s.vertexAttribDivisor(C,D),H[C]=D)}function _(){let C=r.newAttributes,D=r.enabledAttributes;for(let F=0,I=D.length;F<I;F++)D[F]!==C[F]&&(s.disableVertexAttribArray(F),D[F]=0)}function v(C,D,F,I,H,G,B){B===!0?s.vertexAttribIPointer(C,D,F,H,G):s.vertexAttribPointer(C,D,F,I,H,G)}function y(C,D,F,I){g();let H=I.attributes,G=F.getAttributes(),B=D.defaultAttributeValues;for(let V in G){let X=G[V];if(X.location>=0){let $=H[V];if($===void 0&&(V==="instanceMatrix"&&C.instanceMatrix&&($=C.instanceMatrix),V==="instanceColor"&&C.instanceColor&&($=C.instanceColor)),$!==void 0){let et=$.normalized,Mt=$.itemSize,Ht=t.get($);if(Ht===void 0)continue;let Q=Ht.buffer,xt=Ht.type,St=Ht.bytesPerElement,Nt=xt===s.INT||xt===s.UNSIGNED_INT||$.gpuType===cl;if($.isInterleavedBufferAttribute){let _t=$.data,qt=_t.isInterleavedBuffer===!0?_t.stride:_t.itemSize,Xe=$.offset;if(_t.isInstancedInterleavedBuffer||_t.isInstancedBufferAttribute){for(let Ft=0;Ft<X.locationSize;Ft++)m(X.location+Ft,_t.meshPerAttribute);C.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=_t.meshPerAttribute*_t.count)}else for(let Ft=0;Ft<X.locationSize;Ft++)x(X.location+Ft);s.bindBuffer(s.ARRAY_BUFFER,Q);for(let Ft=0;Ft<X.locationSize;Ft++)v(X.location+Ft,Mt/X.locationSize,xt,et,qt*St,(Xe+Mt/X.locationSize*Ft)*St,Nt)}else{if($.isInstancedBufferAttribute){for(let _t=0;_t<X.locationSize;_t++)m(X.location+_t,$.meshPerAttribute);C.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let _t=0;_t<X.locationSize;_t++)x(X.location+_t);s.bindBuffer(s.ARRAY_BUFFER,Q);for(let _t=0;_t<X.locationSize;_t++)v(X.location+_t,Mt/X.locationSize,xt,et,Mt*St,Mt/X.locationSize*_t*St,Nt)}}else if(B!==void 0){let et=B[V];if(et!==void 0)switch(et.length){case 2:s.vertexAttrib2fv(X.location,et);break;case 3:s.vertexAttrib3fv(X.location,et);break;case 4:s.vertexAttrib4fv(X.location,et);break;default:s.vertexAttrib1fv(X.location,et)}}}}_()}function b(){P();for(let C in n){let D=n[C];for(let F in D){let I=D[F];for(let H in I){let G=I[H];for(let B in G)h(G[B].object),delete G[B];delete I[H]}}delete n[C]}}function w(C){if(n[C.id]===void 0)return;let D=n[C.id];for(let F in D){let I=D[F];for(let H in I){let G=I[H];for(let B in G)h(G[B].object),delete G[B];delete I[H]}}delete n[C.id]}function M(C){for(let D in n){let F=n[D];for(let I in F){let H=F[I];if(H[C.id]===void 0)continue;let G=H[C.id];for(let B in G)h(G[B].object),delete G[B];delete H[C.id]}}}function T(C){for(let D in n){let F=n[D],I=C.isInstancedMesh===!0?C.id:0,H=F[I];if(H!==void 0){for(let G in H){let B=H[G];for(let V in B)h(B[V].object),delete B[V];delete H[G]}delete F[I],Object.keys(F).length===0&&delete n[D]}}}function P(){R(),a=!0,r!==i&&(r=i,c(r.object))}function R(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:P,resetDefaultState:R,dispose:b,releaseStatesOfGeometry:w,releaseStatesOfObject:T,releaseStatesOfProgram:M,initAttributes:g,enableAttribute:x,disableUnusedAttributes:_}}function Yx(s,t,e){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let d=0;d<h;d++)u+=c[d];e.update(u,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function qx(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let M=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(M.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(M){return!(M!==ri&&n.convert(M)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(M){let T=M===Ke&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(M!==yn&&M!==Zn&&!T&&n.convert(M)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(M){if(M==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";M="mediump"}return M==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(zt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&zt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&zt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_TEXTURE_SIZE),x=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),_=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),v=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),b=s.getParameter(s.MAX_SAMPLES),w=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:g,maxCubemapSize:x,maxAttributes:m,maxVertexUniforms:_,maxVaryings:v,maxFragmentUniforms:y,maxSamples:b,samples:w}}function Kx(s){let t=this,e=null,n=0,i=!1,r=!1,a=new zn,o=new Wt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let d=f.length!==0||u||n!==0||i;return i=u,n=f.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,d){let p=f.clippingPlanes,g=f.clipIntersection,x=f.clipShadows,m=s.get(f);if(!i||p===null||p.length===0||r&&!x)r?h(null):c();else{let _=r?0:n,v=_*4,y=m.clippingState||null;l.value=y,y=h(p,u,v,d);for(let b=0;b!==v;++b)y[b]=e[b];m.clippingState=y,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,u,d,p){let g=f!==null?f.length:0,x=null;if(g!==0){if(x=l.value,p!==!0||x===null){let m=d+g*4,_=u.matrixWorldInverse;o.getNormalMatrix(_),(x===null||x.length<m)&&(x=new Float32Array(m));for(let v=0,y=d;v!==g;++v,y+=4)a.copy(f[v]).applyMatrix4(_,o),a.normal.toArray(x,y),x[y+3]=a.constant}l.value=x,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,x}}var Ta=class extends ke{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Zr(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new as(5,5,5),r=new ge({name:"CubemapFromEquirect",uniforms:Ls(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:dn,blending:Ui});r.uniforms.tEquirect.value=e;let a=new ye(i,r),o=e.minFilter;return e.minFilter===vn&&(e.minFilter=He),new hr(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}},v0=256,Zx=3,Jx=20,G0=256,W0=16,$x=3,jx=new U,Qx=new ft,xr=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new hr(1,10,null),this._boxMesh=new ye(new as(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){let{size:a=256,position:o=jx}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let f=l.autoClear,u=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,g=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,g===null&&(t.background=l.getClearColor(Qx));let x=new hr(n,i,h);return x.position.copy(o),x.update(l,t),l.autoClear=f,l.autoClearColor=u,l.autoClearDepth=d,l.autoClearStencil=p,t.background=g,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=b0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=M0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(v0,m0(t))}_fromTexture(t,e){t.mapping===Is||t.mapping===dr?this._setSize(t.image.length===0?v0:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=y0(t,!1,!1),n=Math.log2(t)-Zx;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=y0(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===Is||t.mapping===dr?(this._cubemapMaterial===null&&(this._cubemapMaterial=b0()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=M0()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=t1(),this._integrationMaterial=e1());let e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/W0);for(let a=0;a<=n;a++){let o=s.lodToRoughness(a,n);if(a>n-$x)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(G0*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=l,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=n1());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._renderCube(t,0,n),i.envMap.value=t.texture,this._renderCube(r,0,n)}};function y0(s,t,e){return new Ta(s,{minFilter:vn,generateMipmaps:t,type:Ke,colorSpace:kr,depthBuffer:e})}function Ea(s,t,e){return new ge({name:s,uniforms:t,vertexShader:Jt.cube_vert,fragmentShader:e,side:dn,blending:Ui,depthTest:!1,depthWrite:!1})}function t1(){return Ea("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${G0}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function e1(){return Ea("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:W0}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function n1(){return Ea("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Jx}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function M0(){return Ea("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function b0(){return Ea("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function i1(s){let t=new WeakMap,e=new WeakMap,n=null;function i(u,d=!1){return u==null?null:d?a(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===al||d===ol)if(t.has(u)){let p=t.get(u).texture;return o(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let g=new Ta(p.height);return g.fromEquirectangularTexture(s,u),t.set(u,g),u.addEventListener("dispose",c),o(g.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let d=u.mapping,p=d===al||d===ol,g=d===Is||d===dr;if(p||g){let x=e.get(u),m=x!==void 0?x.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return n===null&&(n=new xr(s)),x=p?n.fromEquirectangular(u,x):n.fromCubemap(u,x),x.texture.pmremVersion=u.pmremVersion,e.set(u,x),x.texture;if(x!==void 0)return x.texture;{let _=u.image;return p&&_&&_.height>0||g&&_&&l(_)?(n===null&&(n=new xr(s)),x=p?n.fromEquirectangular(u):n.fromCubemap(u),x.texture.pmremVersion=u.pmremVersion,e.set(u,x),u.addEventListener("dispose",h),x.texture):null}}}return u}function o(u,d){return d===al?u.mapping=Is:d===ol&&(u.mapping=dr),u}function l(u){let d=0,p=6;for(let g=0;g<p;g++)u[g]!==void 0&&d++;return d===p}function c(u){let d=u.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(u){let d=u.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:f}}function s1(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&Ur("WebGLRenderer: "+n+" extension not supported."),i}}}function r1(s,t,e,n){let i={},r=new WeakMap,a=new FinalizationRegistry(p=>delete i[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let x in p.attributes)t.remove(p.attributes[x]);p.removeEventListener("dispose",o),delete i[p.id],a.unregister(p);let g=r.get(p);g&&(t.remove(g),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,g){return i[g.id]!==void 0||(g.addEventListener("dispose",o),i[g.id]=new WeakRef(g),a.register(g,g.id,g),e.memory.geometries++),g}function h(p){let g=p.attributes;for(let x in g)t.update(g[x],s.ARRAY_BUFFER)}function f(p){let g=p.index,x=p.attributes.position,m=0;if(x===void 0)return;let _=g!==null?g.array.length:x.array.length/3-1,v=x.count>=65535?Yr:Xr,y=new v(Math.ceil(_/3)*6,1),b=y.array;if(g!==null){let M=g.array;m=g.version;for(let T=0,P=0;T<_;T+=3){let R=M[T+0],C=M[T+1],D=M[T+2];b[P++]=R,b[P++]=C,b[P++]=C,b[P++]=D,b[P++]=D,b[P++]=R}}else{m=x.version;for(let M=0,T=0;M<_;M+=3){let P=M+0,R=M+1,C=M+2;b[T++]=P,b[T++]=R,b[T++]=R,b[T++]=C,b[T++]=C,b[T++]=P}}y.version=m;let w=r.get(p);w&&t.remove(w),r.set(p,y)}function u(p){let g=r.get(p);if(g){let x=p.index;x!==null&&g.version<x.version&&f(p)}else f(p);return r.get(p)}function d(){for(let p in i){let g=i[p].deref();g!==void 0&&l(g)}}return{get:c,update:h,getWireframeAttribute:u,dispose:d}}function a1(s,t,e){let n;function i(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,u){s.drawElements(n,u,r,f*a),e.update(u,n,1)}function c(f,u,d){d!==0&&(s.drawElementsInstanced(n,u,r,f*a,d),e.update(u,n,d))}function h(f,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,d);let g=0;for(let x=0;x<d;x++)g+=u[x];e.update(g,n,1)}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function o1(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Gt("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function l1(s,t,e){let n=new WeakMap,i=new ve;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==f){let P=function(){M.dispose(),n.delete(o),o.removeEventListener("dispose",P)};u!==void 0&&u.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,x=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],v=0;d===!0&&(v=1),p===!0&&(v=2),g===!0&&(v=3);let y=o.attributes.position.count*v,b=1;y>t.maxTextureSize&&(b=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let w=new Float32Array(y*b*4*f),M=new is(w,y,b,f);M.type=Zn,M.needsUpdate=!0;let T=v*4;for(let R=0;R<f;R++){let C=x[R],D=m[R],F=_[R],I=y*b*4*R;for(let H=0;H<C.count;H++){let G=H*T;d===!0&&(i.fromBufferAttribute(C,H),w[I+G+0]=i.x,w[I+G+1]=i.y,w[I+G+2]=i.z,w[I+G+3]=0),p===!0&&(i.fromBufferAttribute(D,H),w[I+G+4]=i.x,w[I+G+5]=i.y,w[I+G+6]=i.z,w[I+G+7]=0),g===!0&&(i.fromBufferAttribute(F,H),w[I+G+8]=i.x,w[I+G+9]=i.y,w[I+G+10]=i.z,w[I+G+11]=F.itemSize===4?i.w:1)}}u={count:f,texture:M,size:new Lt(y,b)},n.set(o,u),o.addEventListener("dispose",P)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let d=0;for(let g=0;g<c.length;g++)d+=c[g];let p=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function c1(s,t,e,n,i){let r=new WeakMap;function a(c){let h=i.render.frame,f=c.geometry,u=t.get(c,f);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return u}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var h1={[ca]:"LINEAR_TONE_MAPPING",[ha]:"REINHARD_TONE_MAPPING",[fa]:"CINEON_TONE_MAPPING",[Cs]:"ACES_FILMIC_TONE_MAPPING",[da]:"AGX_TONE_MAPPING",[pa]:"NEUTRAL_TONE_MAPPING",[ua]:"CUSTOM_TONE_MAPPING"};function f1(s,t,e,n,i,r){let a=new ke(t,e,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Ee;h.setAttribute("position",new ee([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ee([0,2,0,0,2,0],2));let f=new lr({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new ye(h,f),d=new Rs(-1,1,1,-1,0,1),p=null,g=null,x=!1,m,_=null,v=[],y=!1;this.setSize=function(b,w){a.setSize(b,w),o!==null&&o.setSize(b,w),l!==null&&l.setSize(b,w);for(let M=0;M<v.length;M++){let T=v[M];T.setSize&&T.setSize(b,w)}},this.setEffects=function(b){v=b,y=v.length>0&&v[0].isRenderPass===!0;let w=a.width,M=a.height;v.length>0&&o===null&&(o=new ke(w,M,{type:Ke,depthBuffer:!1,stencilBuffer:!1}),l=new ke(w,M,{type:Ke,depthBuffer:!1,stencilBuffer:!1}));let T=i===!0&&v.some(P=>P.needsDepthTexture===!0);T!==(a.depthTexture!==null)&&(T===!0&&c===null&&(c=new Fi(w,M),r===!0&&(c.format=Hi,c.type=Ps)),a.dispose(),a.depthTexture=T?c:null,a.resolveDepthBuffer=T,a.storeMultisampledDepthBuffer=T);for(let P=0;P<v.length;P++){let R=v[P];R.setSize&&R.setSize(w,M),T&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(c)}},this.begin=function(b,w){if(x||b.toneMapping===_i&&v.length===0)return!1;if(_=w,w!==null){let M=w.width,T=w.height;(a.width!==M||a.height!==T)&&this.setSize(M,T)}return y===!1&&b.setRenderTarget(a),m=b.toneMapping,b.toneMapping=_i,!0},this.hasRenderPass=function(){return y},this.end=function(b,w){b.toneMapping=m,x=!0;let M=a,T=o;for(let P=0;P<v.length;P++){let R=v[P];R.enabled!==!1&&(R.render(b,T,M,w),R.needsSwap!==!1&&(M=T,T=T===o?l:o))}if(p!==b.outputColorSpace||g!==b.toneMapping){p=b.outputColorSpace,g=b.toneMapping,f.defines={},te.getTransfer(p)===pe&&(f.defines.SRGB_TRANSFER="");let P=h1[g];P&&(f.defines[P]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=M.texture,b.setRenderTarget(_),b.render(u,d),_=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),f.dispose()}}var V0=new An,X0=new Fi(1,1),Y0=new Jr(1),q0=new is,K0=new zo,Z0=new Zr,S0=[],w0=[],T0=new Float32Array(16),E0=new Float32Array(9),A0=new Float32Array(4);function _r(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=S0[i];if(r===void 0&&(r=new Float32Array(i),S0[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function je(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Qe(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Zl(s,t){let e=w0[t];e===void 0&&(e=new Int32Array(t),w0[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function u1(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function d1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(je(e,t))return;s.uniform2fv(this.addr,t),Qe(e,t)}}function p1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(je(e,t))return;s.uniform3fv(this.addr,t),Qe(e,t)}}function m1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(je(e,t))return;s.uniform4fv(this.addr,t),Qe(e,t)}}function g1(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(je(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Qe(e,t)}else{if(je(e,n))return;A0.set(n),s.uniformMatrix2fv(this.addr,!1,A0),Qe(e,n)}}function x1(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(je(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Qe(e,t)}else{if(je(e,n))return;E0.set(n),s.uniformMatrix3fv(this.addr,!1,E0),Qe(e,n)}}function _1(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(je(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Qe(e,t)}else{if(je(e,n))return;T0.set(n),s.uniformMatrix4fv(this.addr,!1,T0),Qe(e,n)}}function v1(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function y1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(je(e,t))return;s.uniform2iv(this.addr,t),Qe(e,t)}}function M1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(je(e,t))return;s.uniform3iv(this.addr,t),Qe(e,t)}}function b1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(je(e,t))return;s.uniform4iv(this.addr,t),Qe(e,t)}}function S1(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function w1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(je(e,t))return;s.uniform2uiv(this.addr,t),Qe(e,t)}}function T1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(je(e,t))return;s.uniform3uiv(this.addr,t),Qe(e,t)}}function E1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(je(e,t))return;s.uniform4uiv(this.addr,t),Qe(e,t)}}function Jl(s){return s.version===0&&(s.compareFunction=Xh,s.needsUpdate=!0),s}function A1(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=Jl(X0):r=V0,e.setTexture2D(t||r,i)}function R1(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||K0,i)}function C1(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Jl(Y0):r=Z0,e.setTextureCube(t||r,i)}function I1(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||q0,i)}function P1(s){switch(s){case 5126:return u1;case 35664:return d1;case 35665:return p1;case 35666:return m1;case 35674:return g1;case 35675:return x1;case 35676:return _1;case 5124:case 35670:return v1;case 35667:case 35671:return y1;case 35668:case 35672:return M1;case 35669:case 35673:return b1;case 5125:return S1;case 36294:return w1;case 36295:return T1;case 36296:return E1;case 35678:case 36198:case 36298:case 36306:case 35682:return A1;case 35679:case 36299:case 36307:return R1;case 35680:case 36300:case 36308:case 36293:return C1;case 36289:case 36303:case 36311:case 36292:return I1}}function L1(s,t){s.uniform1fv(this.addr,t)}function N1(s,t){let e=_r(t,this.size,2);s.uniform2fv(this.addr,e)}function D1(s,t){let e=_r(t,this.size,3);s.uniform3fv(this.addr,e)}function z1(s,t){let e=_r(t,this.size,4);s.uniform4fv(this.addr,e)}function F1(s,t){let e=_r(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function O1(s,t){let e=_r(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function U1(s,t){let e=_r(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function B1(s,t){s.uniform1iv(this.addr,t)}function k1(s,t){s.uniform2iv(this.addr,t)}function H1(s,t){s.uniform3iv(this.addr,t)}function G1(s,t){s.uniform4iv(this.addr,t)}function W1(s,t){s.uniform1uiv(this.addr,t)}function V1(s,t){s.uniform2uiv(this.addr,t)}function X1(s,t){s.uniform3uiv(this.addr,t)}function Y1(s,t){s.uniform4uiv(this.addr,t)}function q1(s,t,e){let n=this.cache,i=t.length,r=Zl(e,i);je(n,r)||(s.uniform1iv(this.addr,r),Qe(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=Jl(X0):a=V0;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function K1(s,t,e){let n=this.cache,i=t.length,r=Zl(e,i);je(n,r)||(s.uniform1iv(this.addr,r),Qe(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||K0,r[a])}function Z1(s,t,e){let n=this.cache,i=t.length,r=Zl(e,i);je(n,r)||(s.uniform1iv(this.addr,r),Qe(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=Jl(Y0):a=Z0;for(let o=0;o!==i;++o)e.setTextureCube(t[o]||a,r[o])}function J1(s,t,e){let n=this.cache,i=t.length,r=Zl(e,i);je(n,r)||(s.uniform1iv(this.addr,r),Qe(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||q0,r[a])}function $1(s){switch(s){case 5126:return L1;case 35664:return N1;case 35665:return D1;case 35666:return z1;case 35674:return F1;case 35675:return O1;case 35676:return U1;case 5124:case 35670:return B1;case 35667:case 35671:return k1;case 35668:case 35672:return H1;case 35669:case 35673:return G1;case 5125:return W1;case 36294:return V1;case 36295:return X1;case 36296:return Y1;case 35678:case 36198:case 36298:case 36306:case 35682:return q1;case 35679:case 36299:case 36307:return K1;case 35680:case 36300:case 36308:case 36293:return Z1;case 36289:case 36303:case 36311:case 36292:return J1}}var of=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=P1(e.type)}},lf=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=$1(e.type)}},cf=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},rf=/(\w+)(\])?(\[|\.)?/g;function R0(s,t){s.seq.push(t),s.map[t.id]=t}function j1(s,t,e){let n=s.name,i=n.length;for(rf.lastIndex=0;;){let r=rf.exec(n),a=rf.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){R0(e,c===void 0?new of(o,s,t):new lf(o,s,t));break}else{let f=e.map[o];f===void 0&&(f=new cf(o),R0(e,f)),e=f}}}var gr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);j1(o,l,this)}let i=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function C0(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var Q1=37297,t_=0;function e_(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var I0=new Wt;function n_(s){te._getMatrix(I0,te.workingColorSpace,s);let t=`mat3( ${I0.elements.map(e=>e.toFixed(4))} )`;switch(te.getTransfer(s)){case Hr:return[t,"LinearTransferOETF"];case pe:return[t,"sRGBTransferOETF"];default:return zt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function P0(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+e_(s.getShaderSource(t),o)}else return r}function i_(s,t){let e=n_(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var s_={[ca]:"Linear",[ha]:"Reinhard",[fa]:"Cineon",[Cs]:"ACESFilmic",[da]:"AgX",[pa]:"Neutral",[ua]:"Custom"};function r_(s,t){let e=s_[t];return e===void 0?(zt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var ql=new U;function a_(){te.getLuminanceCoefficients(ql);let s=ql.x.toFixed(4),t=ql.y.toFixed(4),e=ql.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function o_(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(wa).join(`
`)}function l_(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function c_(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function wa(s){return s!==""}function L0(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function N0(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var h_=/^[ \t]*#include +<([\w\d./]+)>/gm;function hf(s){return s.replace(h_,f_)}function f_(s,t){let e=Jt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return hf(e)}var u_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function D0(s){return s.replace(u_,d_)}function d_(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function z0(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var p_={[oa]:"SHADOWMAP_TYPE_PCF",[fr]:"SHADOWMAP_TYPE_VSM"};function m_(s){return p_[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var g_={[dr]:"ENVMAP_MODE_REFRACTION"};function x_(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":g_[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var __={[zh]:"ENVMAP_BLENDING_MULTIPLY",[Qu]:"ENVMAP_BLENDING_MIX",[t0]:"ENVMAP_BLENDING_ADD"};function v_(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":__[s.combine]||"ENVMAP_BLENDING_NONE"}function y_(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=m_(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=x_(e),f=v_(e),u=o_(e),d=l_(r),p=i.createProgram(),g,x,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(wa).join(`
`),g.length>0&&(g+=`
`),x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(wa).join(`
`),x.length>0&&(x+=`
`)):(g=[z0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(wa).join(`
`),x=[z0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==_i?"#define TONE_MAPPING":"",e.toneMapping!==_i?Jt.tonemapping_pars_fragment:"",e.toneMapping!==_i?r_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Jt.colorspace_pars_fragment,i_("linearToOutputTexel",e.outputColorSpace),a_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(wa).join(`
`)),a=hf(a),a=L0(a,e),a=N0(a,e),o=hf(o),o=L0(o,e),o=N0(o,e),a=D0(a),o=D0(o),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,g=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,x=["#define varying in",e.glslVersion===Yh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Yh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);let _=m+g+a,v=m+x+o,y=C0(i,i.VERTEX_SHADER,_),b=C0(i,i.FRAGMENT_SHADER,v);i.attachShader(p,y),i.attachShader(p,b),e.index0AttributeName!==void 0?i.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function w(R){if(s.debug.checkShaderErrors){let C=i.getProgramInfoLog(p)||"",D=i.getShaderInfoLog(y)||"",F=i.getShaderInfoLog(b)||"",I=C.trim(),H=D.trim(),G=F.trim(),B=!0,V=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(B=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,y,b);else{let X=P0(i,y,"vertex"),$=P0(i,b,"fragment");Gt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+I+`
`+X+`
`+$)}else I!==""?zt("WebGLProgram: Program Info Log:",I):(H===""||G==="")&&(V=!1);V&&(R.diagnostics={runnable:B,programLog:I,vertexShader:{log:H,prefix:g},fragmentShader:{log:G,prefix:x}})}i.deleteShader(y),i.deleteShader(b),M=new gr(i,p),T=c_(i,p)}let M;this.getUniforms=function(){return M===void 0&&w(this),M};let T;this.getAttributes=function(){return T===void 0&&w(this),T};let P=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=i.getProgramParameter(p,Q1)),P},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=t_++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=b,this}var M_=0,ff=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new uf(t),e.set(t,n)),n}},uf=class{constructor(t){this.id=M_++,this.code=t,this.usedTimes=0}};function b_(s){return s===hs||s===ya||s===Ma}function S_(s,t,e,n,i,r){let a=new Wr,o=new ff,l=new Set,c=[],h=new Map,f=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(M){return l.add(M),M===0?"uv":`uv${M}`}function p(M,T,P,R,C,D){let F=R.fog,I=C.geometry,H=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?R.environment:null,G=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap,B=t.get(M.envMap||H,G),V=u[M.type],X=n.precision;M.precision!==null&&(X=n.getMaxPrecision(M.precision),X!==M.precision&&zt("WebGLProgram.getParameters:",M.precision,"not supported, using",X,"instead."));let $=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,et=$!==void 0?$.length:0,Mt=0;I.morphAttributes.position!==void 0&&(Mt=1),I.morphAttributes.normal!==void 0&&(Mt=2),I.morphAttributes.color!==void 0&&(Mt=3);let Ht,Q,xt,St;if(V){let mt=yi[V];Ht=mt.vertexShader,Q=mt.fragmentShader}else{Ht=M.vertexShader,Q=M.fragmentShader;let mt=o.getVertexShaderStage(M),_e=o.getFragmentShaderStage(M);o.update(M,mt,_e),xt=mt.id,St=_e.id}let Nt=s.getRenderTarget(),_t=s.state.buffers.depth.getReversed(),qt=C.isInstancedMesh===!0,Xe=C.isBatchedMesh===!0,Ft=!!M.map,xe=!!M.matcap,Me=!!B,ie=Me&&B.isPMREMTexture===!0,fn=!!M.aoMap,Ze=!!M.lightMap,Pn=!!M.bumpMap&&M.wireframe===!1,De=!!M.normalMap,fi=!!M.displacementMap,tn=!!M.emissiveMap,Gn=!!M.metalnessMap,Wn=!!M.roughnessMap,Vn=M.anisotropy>0,k=M.clearcoat>0,Xn=M.diffuseRoughness>0,Pe=M.dispersion>0,Le=M.retroreflectivity>0,pt=M.iridescence>0,Je=M.sheen>0,Dt=M.transmission>0,Vt=Vn&&!!M.anisotropyMap,L=k&&!!M.clearcoatMap,E=k&&!!M.clearcoatNormalMap,Y=k&&!!M.clearcoatRoughnessMap,it=Xn&&!!M.diffuseRoughnessMap,nt=pt&&!!M.iridescenceMap,at=pt&&!!M.iridescenceThicknessMap,ut=Je&&!!M.sheenColorMap,J=Je&&!!M.sheenRoughnessMap,j=!!M.specularMap,lt=!!M.specularColorMap,z=!!M.specularIntensityMap,tt=Dt&&!!M.transmissionMap,Z=Dt&&!!M.thicknessMap,ct=!!M.gradientMap,rt=!!M.alphaMap,ot=M.alphaTest>0,Ct=!!M.alphaHash,Zt=!!M.extensions,st=_i;M.toneMapped&&(Nt===null||Nt.isXRRenderTarget===!0)&&(st=s.toneMapping);let Pt=ie?B.isCompressedCubeTexture?B.image[0].mipmaps:B.mipmaps:null,Kt={shaderID:V,shaderType:M.type,shaderName:M.name,vertexShader:Ht,fragmentShader:Q,defines:M.defines,customVertexShaderID:xt,customFragmentShaderID:St,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:X,batching:Xe,batchingColor:Xe&&C._colorsTexture!==null,instancing:qt,instancingColor:qt&&C.instanceColor!==null,instancingMorph:qt&&C.morphTexture!==null,outputColorSpace:Nt===null?s.outputColorSpace:Nt.isXRRenderTarget===!0?Nt.texture.colorSpace:te.workingColorSpace,alphaToCoverage:!!M.alphaToCoverage,map:Ft,matcap:xe,envMap:Me,envMapMode:Me&&B.mapping,envMapPMREM:ie,envMapMaxLod:ie?Pt.length-1:null,envMapSize:ie?Pt[0].width:null,aoMap:fn,lightMap:Ze,bumpMap:Pn,normalMap:De,displacementMap:fi,emissiveMap:tn,normalMapObjectSpace:De&&M.normalMapType===i0,normalMapTangentSpace:De&&M.normalMapType===Xl,packedNormalMap:De&&M.normalMapType===Xl&&b_(M.normalMap.format),metalnessMap:Gn,roughnessMap:Wn,anisotropy:Vn,anisotropyMap:Vt,clearcoat:k,clearcoatMap:L,clearcoatNormalMap:E,clearcoatRoughnessMap:Y,diffuseRoughness:Xn,diffuseRoughnessMap:it,dispersion:Pe,retroreflection:Le,iridescence:pt,iridescenceMap:nt,iridescenceThicknessMap:at,sheen:Je,sheenColorMap:ut,sheenRoughnessMap:J,specularMap:j,specularColorMap:lt,specularIntensityMap:z,transmission:Dt,transmissionMap:tt,thicknessMap:Z,gradientMap:ct,opaque:M.transparent===!1&&M.blending===ur&&M.alphaToCoverage===!1,alphaMap:rt,alphaTest:ot,alphaHash:Ct,combine:M.combine,mapUv:Ft&&d(M.map.channel),aoMapUv:fn&&d(M.aoMap.channel),lightMapUv:Ze&&d(M.lightMap.channel),bumpMapUv:Pn&&d(M.bumpMap.channel),normalMapUv:De&&d(M.normalMap.channel),displacementMapUv:fi&&d(M.displacementMap.channel),emissiveMapUv:tn&&d(M.emissiveMap.channel),metalnessMapUv:Gn&&d(M.metalnessMap.channel),roughnessMapUv:Wn&&d(M.roughnessMap.channel),anisotropyMapUv:Vt&&d(M.anisotropyMap.channel),clearcoatMapUv:L&&d(M.clearcoatMap.channel),clearcoatNormalMapUv:E&&d(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Y&&d(M.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:it&&d(M.diffuseRoughnessMap.channel),iridescenceMapUv:nt&&d(M.iridescenceMap.channel),iridescenceThicknessMapUv:at&&d(M.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&d(M.sheenColorMap.channel),sheenRoughnessMapUv:J&&d(M.sheenRoughnessMap.channel),specularMapUv:j&&d(M.specularMap.channel),specularColorMapUv:lt&&d(M.specularColorMap.channel),specularIntensityMapUv:z&&d(M.specularIntensityMap.channel),transmissionMapUv:tt&&d(M.transmissionMap.channel),thicknessMapUv:Z&&d(M.thicknessMap.channel),alphaMapUv:rt&&d(M.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(De||Vn),vertexNormals:!!I.attributes.normal,vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!I.attributes.uv&&(Ft||rt),fog:!!F,useFog:M.fog===!0,fogExp2:!!F&&F.isFogExp2,flatShading:M.wireframe===!1&&(M.flatShading===!0||I.attributes.normal===void 0&&De===!1&&(M.isMeshLambertMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isMeshPhysicalMaterial)),sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:_t,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:et,morphTextureStride:Mt,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numLightProbeGrids:D.filter(mt=>mt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:M.dithering,shadowMapEnabled:s.shadowMap.enabled&&P.length>0,shadowMapType:s.shadowMap.type,toneMapping:st,decodeVideoTexture:Ft&&M.map.isVideoTexture===!0&&te.getTransfer(M.map.colorSpace)===pe,decodeVideoTextureEmissive:tn&&M.emissiveMap.isVideoTexture===!0&&te.getTransfer(M.emissiveMap.colorSpace)===pe,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===_n,flipSided:M.side===dn,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Zt&&M.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Zt&&M.extensions.multiDraw===!0||Xe)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Kt.vertexUv1s=l.has(1),Kt.vertexUv2s=l.has(2),Kt.vertexUv3s=l.has(3),l.clear(),Kt}function g(M){let T=[];if(M.shaderID?T.push(M.shaderID):(T.push(M.customVertexShaderID),T.push(M.customFragmentShaderID)),M.defines!==void 0)for(let P in M.defines)T.push(P),T.push(M.defines[P]);return M.isRawShaderMaterial===!1&&(x(T,M),m(T,M),T.push(s.outputColorSpace)),T.push(M.customProgramCacheKey),T.join()}function x(M,T){M.push(T.precision),M.push(T.outputColorSpace),M.push(T.envMapMode),M.push(T.envMapPMREM),M.push(T.envMapMaxLod),M.push(T.envMapSize),M.push(T.mapUv),M.push(T.alphaMapUv),M.push(T.lightMapUv),M.push(T.aoMapUv),M.push(T.bumpMapUv),M.push(T.normalMapUv),M.push(T.displacementMapUv),M.push(T.emissiveMapUv),M.push(T.metalnessMapUv),M.push(T.roughnessMapUv),M.push(T.anisotropyMapUv),M.push(T.clearcoatMapUv),M.push(T.clearcoatNormalMapUv),M.push(T.clearcoatRoughnessMapUv),M.push(T.diffuseRoughnessMapUv),M.push(T.iridescenceMapUv),M.push(T.iridescenceThicknessMapUv),M.push(T.sheenColorMapUv),M.push(T.sheenRoughnessMapUv),M.push(T.specularMapUv),M.push(T.specularColorMapUv),M.push(T.specularIntensityMapUv),M.push(T.transmissionMapUv),M.push(T.thicknessMapUv),M.push(T.combine),M.push(T.fogExp2),M.push(T.sizeAttenuation),M.push(T.morphTargetsCount),M.push(T.numSunLights),M.push(T.numDirLights),M.push(T.numPointLights),M.push(T.numSpotLights),M.push(T.numSpotLightMaps),M.push(T.numHemiLights),M.push(T.numRectAreaLights),M.push(T.numSunLightShadows),M.push(T.numDirLightShadows),M.push(T.numPointLightShadows),M.push(T.numSpotLightShadows),M.push(T.numSpotLightShadowsWithMaps),M.push(T.numLightProbes),M.push(T.numLightProbeGrids),M.push(T.shadowMapType),M.push(T.toneMapping),M.push(T.numClippingPlanes),M.push(T.numClipIntersection),M.push(T.depthPacking)}function m(M,T){a.disableAll(),T.instancing&&a.enable(0),T.instancingColor&&a.enable(1),T.instancingMorph&&a.enable(2),T.matcap&&a.enable(3),T.envMap&&a.enable(4),T.normalMapObjectSpace&&a.enable(5),T.normalMapTangentSpace&&a.enable(6),T.clearcoat&&a.enable(7),T.iridescence&&a.enable(8),T.alphaTest&&a.enable(9),T.vertexColors&&a.enable(10),T.vertexAlphas&&a.enable(11),T.vertexUv1s&&a.enable(12),T.vertexUv2s&&a.enable(13),T.vertexUv3s&&a.enable(14),T.vertexTangents&&a.enable(15),T.anisotropy&&a.enable(16),T.alphaHash&&a.enable(17),T.batching&&a.enable(18),T.dispersion&&a.enable(19),T.retroreflection&&a.enable(24),T.diffuseRoughness&&a.enable(25),T.batchingColor&&a.enable(20),T.gradientMap&&a.enable(21),T.packedNormalMap&&a.enable(22),T.vertexNormals&&a.enable(23),M.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.reversedDepthBuffer&&a.enable(4),T.skinning&&a.enable(5),T.morphTargets&&a.enable(6),T.morphNormals&&a.enable(7),T.morphColors&&a.enable(8),T.premultipliedAlpha&&a.enable(9),T.shadowMapEnabled&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),T.decodeVideoTextureEmissive&&a.enable(20),T.alphaToCoverage&&a.enable(21),T.numLightProbeGrids>0&&a.enable(22),T.hasPositionAttribute&&a.enable(23),M.push(a.mask)}function _(M){let T=u[M.type],P;if(T){let R=yi[T];P=Wi.clone(R.uniforms)}else P=M.uniforms;return P}function v(M,T){let P=h.get(T);return P!==void 0?++P.usedTimes:(P=new y_(s,T,M,i),c.push(P),h.set(T,P)),P}function y(M){if(--M.usedTimes===0){let T=c.indexOf(M);c[T]=c[c.length-1],c.pop(),h.delete(M.cacheKey),M.destroy()}}function b(M){o.remove(M)}function w(){o.dispose()}return{getParameters:p,getProgramCacheKey:g,getUniforms:_,acquireProgram:v,releaseProgram:y,releaseShaderCache:b,programs:c,dispose:w}}function w_(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function T_(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function F0(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function O0(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function o(u,d,p,g,x,m){let _=s[t];return _===void 0?(_={id:u.id,object:u,geometry:d,material:p,materialVariant:a(u),groupOrder:g,renderOrder:u.renderOrder,z:x,group:m},s[t]=_):(_.id=u.id,_.object=u,_.geometry=d,_.material=p,_.materialVariant=a(u),_.groupOrder=g,_.renderOrder=u.renderOrder,_.z=x,_.group=m),t++,_}function l(u,d,p,g,x,m,_){_.reversedDepth===!0&&(x=-x);let v=o(u,d,p,g,x,m);p.transmission>0?n.push(v):p.transparent===!0?i.push(v):e.push(v)}function c(u,d,p,g,x,m){let _=o(u,d,p,g,x,m);p.transmission>0?n.unshift(_):p.transparent===!0?i.unshift(_):e.unshift(_)}function h(u,d){e.length>1&&e.sort(u||T_),n.length>1&&n.sort(d||F0),i.length>1&&i.sort(d||F0)}function f(){for(let u=t,d=s.length;u<d;u++){let p=s[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:f,sort:h}}function E_(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new O0,s.set(n,[a])):i>=r.length?(a=new O0,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function A_(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new U,color:new ft};break;case"SpotLight":e={position:new U,direction:new U,color:new ft,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new U,color:new ft,distance:0,decay:0};break;case"HemisphereLight":e={direction:new U,skyColor:new ft,groundColor:new ft};break;case"RectAreaLight":e={color:new ft,position:new U,halfWidth:new U,halfHeight:new U};break}return s[t.id]=e,e}}}function R_(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var C_=0;function I_(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function P_(s){let t=new A_,e=R_(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new U);let i=new U,r=new de,a=new de;function o(c){let h=0,f=0,u=0;for(let D=0;D<9;D++)n.probe[D].set(0,0,0);let d=0,p=0,g=0,x=0,m=0,_=0,v=0,y=0,b=0,w=0,M=0,T=0,P=0,R=0;c.sort(I_);for(let D=0,F=c.length;D<F;D++){let I=c[D],H=I.color,G=I.intensity,B=I.distance,V=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===hs?V=I.shadow.map.texture:V=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=H.r*G,f+=H.g*G,u+=H.b*G;else if(I.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(I.sh.coefficients[X],G);R++}else if(I.isSunLight){let X=t.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let $=I.shadow,et=e.get(I);et.shadowIntensity=$.intensity,et.shadowBias=$.bias,et.shadowNormalBias=$.normalBias,et.shadowRadius=$.radius,et.shadowMapSize.copy($.mapSize).multiply($.getFrameExtents()),n.sunShadow[p]=et,n.sunShadowMap[p]=V;let Mt=$.getViewportCount();for(let Ht=0;Ht<Mt;Ht++)n.sunShadowMatrix[g+Ht]=$.getMatrix(Ht),n.sunShadowCascade[g+Ht]=$._cascadeData[Ht];g+=Mt,p++}n.sun[d]=X,d++}else if(I.isDirectionalLight){let X=t.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let $=I.shadow,et=e.get(I);et.shadowIntensity=$.intensity,et.shadowBias=$.bias,et.shadowNormalBias=$.normalBias,et.shadowRadius=$.radius,et.shadowMapSize=$.mapSize,n.directionalShadow[x]=et,n.directionalShadowMap[x]=V,n.directionalShadowMatrix[x]=I.shadow.matrix,b++}n.directional[x]=X,x++}else if(I.isSpotLight){let X=t.get(I);X.position.setFromMatrixPosition(I.matrixWorld),X.color.copy(H).multiplyScalar(G),X.distance=B,X.coneCos=Math.cos(I.angle),X.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),X.decay=I.decay,n.spot[_]=X;let $=I.shadow;if(I.map&&(n.spotLightMap[T]=I.map,T++,$.updateMatrices(I),I.castShadow&&P++),n.spotLightMatrix[_]=$.matrix,I.castShadow){let et=e.get(I);et.shadowIntensity=$.intensity,et.shadowBias=$.bias,et.shadowNormalBias=$.normalBias,et.shadowRadius=$.radius,et.shadowMapSize=$.mapSize,n.spotShadow[_]=et,n.spotShadowMap[_]=V,M++}_++}else if(I.isRectAreaLight){let X=t.get(I);X.color.copy(H).multiplyScalar(G),X.halfWidth.set(I.width*.5,0,0),X.halfHeight.set(0,I.height*.5,0),n.rectArea[v]=X,v++}else if(I.isPointLight){let X=t.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity),X.distance=I.distance,X.decay=I.decay,I.castShadow){let $=I.shadow,et=e.get(I);et.shadowIntensity=$.intensity,et.shadowBias=$.bias,et.shadowNormalBias=$.normalBias,et.shadowRadius=$.radius,et.shadowMapSize=$.mapSize,et.shadowCameraNear=$.camera.near,et.shadowCameraFar=$.camera.far,n.pointShadow[m]=et,n.pointShadowMap[m]=V,n.pointShadowMatrix[m]=I.shadow.matrix,w++}n.point[m]=X,m++}else if(I.isHemisphereLight){let X=t.get(I);X.skyColor.copy(I.color).multiplyScalar(G),X.groundColor.copy(I.groundColor).multiplyScalar(G),n.hemi[y]=X,y++}}v>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=gt.LTC_FLOAT_1,n.rectAreaLTC2=gt.LTC_FLOAT_2):(n.rectAreaLTC1=gt.LTC_HALF_1,n.rectAreaLTC2=gt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;let C=n.hash;(C.sunLength!==d||C.directionalLength!==x||C.pointLength!==m||C.spotLength!==_||C.rectAreaLength!==v||C.hemiLength!==y||C.numSunShadows!==p||C.numDirectionalShadows!==b||C.numPointShadows!==w||C.numSpotShadows!==M||C.numSpotMaps!==T||C.numLightProbes!==R)&&(n.sun.length=d,n.directional.length=x,n.spot.length=_,n.rectArea.length=v,n.point.length=m,n.hemi.length=y,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=g,n.sunShadowCascade.length=g,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.directionalShadowMatrix.length=b,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=M,n.spotShadowMap.length=M,n.spotLightMatrix.length=M+T-P,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=P,n.numLightProbes=R,C.sunLength=d,C.directionalLength=x,C.pointLength=m,C.spotLength=_,C.rectAreaLength=v,C.hemiLength=y,C.numSunShadows=p,C.numDirectionalShadows=b,C.numPointShadows=w,C.numSpotShadows=M,C.numSpotMaps=T,C.numLightProbes=R,n.version=C_++)}function l(c,h){let f=0,u=0,d=0,p=0,g=0,x=0,m=h.matrixWorldInverse;for(let _=0,v=c.length;_<v;_++){let y=c[_];if(y.isSunLight){let b=n.sun[f];b.direction.setFromMatrixPosition(y.matrixWorld),b.direction.transformDirection(m),f++}else if(y.isDirectionalLight){let b=n.directional[u];b.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(i),b.direction.transformDirection(m),u++}else if(y.isSpotLight){let b=n.spot[p];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(m),b.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(i),b.direction.transformDirection(m),p++}else if(y.isRectAreaLight){let b=n.rectArea[g];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(m),a.identity(),r.copy(y.matrixWorld),r.premultiply(m),a.extractRotation(r),b.halfWidth.set(y.width*.5,0,0),b.halfHeight.set(0,y.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),g++}else if(y.isPointLight){let b=n.point[d];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(m),d++}else if(y.isHemisphereLight){let b=n.hemi[x];b.direction.setFromMatrixPosition(y.matrixWorld),b.direction.transformDirection(m),x++}}}return{setup:o,setupView:l,state:n}}function U0(s){let t=new P_(s),e=[],n=[],i=[];function r(f){h.camera=f,e.length=0,n.length=0,i.length=0}function a(f){f.isLightProbeGrid?i.push(f):e.push(f)}function o(f){n.push(f)}function l(){t.setup(e),i.sort((f,u)=>f.priority-u.priority||f.id-u.id)}function c(f){t.setupView(e,f)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function L_(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new U0(s),t.set(i,[o])):r>=a.length?(o=new U0(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var N_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,D_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,z_=[new U(1,0,0),new U(-1,0,0),new U(0,1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1)],F_=[new U(0,-1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1),new U(0,-1,0),new U(0,-1,0)],B0=new de,Sa=new U,af=new U;function O_(s,t,e){let n=new rs,i=new Lt,r=new Lt,a=new ve,o=new Go,l=new Wo,c={},h=e.maxTextureSize,f={[ii]:dn,[dn]:ii,[_n]:_n},u=new ge({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Lt},radius:{value:4}},vertexShader:N_,fragmentShader:D_}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let p=new Ee;p.setAttribute("position",new Be(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new ye(p,u),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=oa;let m=this.type;this.render=function(w,M,T){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||w.length===0)return;this.type===nl&&(zt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=oa);let P=s.getRenderTarget(),R=s.getActiveCubeFace(),C=s.getActiveMipmapLevel(),D=s.state;D.setBlending(Ui),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let F=m!==this.type;F&&M.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(H=>H.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,H=w.length;I<H;I++){let G=w[I],B=G.shadow;if(B===void 0){zt("WebGLShadowMap:",G,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;i.copy(B.mapSize);let V=B.getFrameExtents();i.multiply(V),r.copy(B.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/V.x),i.x=r.x*V.x,B.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/V.y),i.y=r.y*V.y,B.mapSize.y=r.y));let X=s.state.buffers.depth.getReversed();if(B.camera._reversedDepth=X,B.map===null||F===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===fr){if(G.isPointLight){zt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new ke(i.x,i.y,{format:hs,type:Ke,minFilter:He,magFilter:He,generateMipmaps:!1}),B.map.texture.name=G.name+".shadowMap",B.map.depthTexture=new Fi(i.x,i.y,Zn),B.map.depthTexture.name=G.name+".shadowMapDepth",B.map.depthTexture.format=Li,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=an,B.map.depthTexture.magFilter=an}else G.isPointLight?(B.map=new Ta(i.x),B.map.depthTexture=new Jr(i.x,si)):(B.map=new ke(i.x,i.y),B.map.depthTexture=new Fi(i.x,i.y,si)),B.map.depthTexture.name=G.name+".shadowMap",B.map.depthTexture.format=Li,this.type===oa?(B.map.depthTexture.compareFunction=X?Vh:Wh,B.map.depthTexture.minFilter=He,B.map.depthTexture.magFilter=He):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=an,B.map.depthTexture.magFilter=an);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==i.x||B.map.height!==i.y)&&B.map.setSize(i.x,i.y);let $=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();G.isPointLight!==!0&&B.updateMatrices(G,T);let et=(B.camera.layers.mask&4294967294)!==0?B.camera.layers:T.layers;for(let Mt=0;Mt<$;Mt++){let Ht=B.getCamera(Mt);if(G.isPointLight){let Q=B.camera,xt=B.matrix,St=G.distance||Q.far;St!==Q.far&&(Q.far=St,Q.updateProjectionMatrix()),Sa.setFromMatrixPosition(G.matrixWorld),Q.position.copy(Sa),af.copy(Q.position),af.add(z_[Mt]),Q.up.copy(F_[Mt]),Q.lookAt(af),Q.updateMatrixWorld(),xt.makeTranslation(-Sa.x,-Sa.y,-Sa.z),B0.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),B._frustum.setFromProjectionMatrix(B0,Q.coordinateSystem,Q.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)s.setRenderTarget(B.map,Mt),s.clear();else{Mt===0&&(s.setRenderTarget(B.map),s.clear());let Q=B.getViewport(Mt);a.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),D.viewport(a)}n=B.getFrustum(Mt),y(M,T,Ht,G,et,this.type)}B.isPointLightShadow!==!0&&this.type===fr&&_(B,T),B.needsUpdate=!1}m=this.type,x.needsUpdate=!1,s.setRenderTarget(P,R,C)};function _(w,M){let T=t.update(g);u.defines.VSM_SAMPLES!==w.blurSamples&&(u.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null?w.mapPass=new ke(i.x,i.y,{format:hs,type:Ke}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),u.uniforms.shadow_pass.value=w.map.depthTexture,u.uniforms.resolution.value.set(w.map.width,w.map.height),u.uniforms.radius.value=w.radius,s.setRenderTarget(w.mapPass),s.clear(),s.renderBufferDirect(M,null,T,u,g,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,s.setRenderTarget(w.map),s.clear(),s.renderBufferDirect(M,null,T,d,g,null)}function v(w,M,T,P){let R=null,C=T.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(C!==void 0)R=C;else if(R=T.isPointLight===!0?l:o,s.localClippingEnabled&&M.clipShadows===!0&&Array.isArray(M.clippingPlanes)&&M.clippingPlanes.length!==0||M.displacementMap&&M.displacementScale!==0||M.alphaMap&&M.alphaTest>0||M.map&&M.alphaTest>0||M.alphaToCoverage===!0){let D=R.uuid,F=M.uuid,I=c[D];I===void 0&&(I={},c[D]=I);let H=I[F];H===void 0&&(H=R.clone(),I[F]=H,M.addEventListener("dispose",b)),R=H}if(R.visible=M.visible,R.wireframe=M.wireframe,P===fr?R.side=M.shadowSide!==null?M.shadowSide:M.side:R.side=M.shadowSide!==null?M.shadowSide:f[M.side],R.alphaMap=M.alphaMap,R.alphaTest=M.alphaToCoverage===!0?.5:M.alphaTest,R.map=M.map,R.clipShadows=M.clipShadows,R.clippingPlanes=M.clippingPlanes,R.clipIntersection=M.clipIntersection,R.displacementMap=M.displacementMap,R.displacementScale=M.displacementScale,R.displacementBias=M.displacementBias,R.wireframeLinewidth=M.wireframeLinewidth,R.linewidth=M.linewidth,T.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let D=s.properties.get(R);D.light=T}return R}function y(w,M,T,P,R,C){if(w.visible===!1)return;if(w.layers.test(R)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&C===fr)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,w.matrixWorld);let I=t.update(w),H=w.material;if(Array.isArray(H)){let G=I.groups;for(let B=0,V=G.length;B<V;B++){let X=G[B],$=H[X.materialIndex];if($&&$.visible){let et=v(w,$,P,C);w.onBeforeShadow(s,w,M,T,I,et,X),s.renderBufferDirect(T,null,I,et,w,X),w.onAfterShadow(s,w,M,T,I,et,X)}}}else if(H.visible){let G=v(w,H,P,C);w.onBeforeShadow(s,w,M,T,I,G,null),s.renderBufferDirect(T,null,I,G,w,null),w.onAfterShadow(s,w,M,T,I,G,null)}}let F=w.children;for(let I=0,H=F.length;I<H;I++)y(F[I],M,T,P,R,C)}function b(w){w.target.removeEventListener("dispose",b);for(let T in c){let P=c[T],R=w.target.uuid;R in P&&(P[R].dispose(),delete P[R])}}}function U_(s,t){function e(){let z=!1,tt=new ve,Z=null,ct=new ve(0,0,0,0);return{setMask:function(rt){Z!==rt&&!z&&(s.colorMask(rt,rt,rt,rt),Z=rt)},setLocked:function(rt){z=rt},setClear:function(rt,ot,Ct,Zt,st){st===!0&&(rt*=Zt,ot*=Zt,Ct*=Zt),tt.set(rt,ot,Ct,Zt),ct.equals(tt)===!1&&(s.clearColor(rt,ot,Ct,Zt),ct.copy(tt))},reset:function(){z=!1,Z=null,ct.set(-1,0,0,0)}}}function n(){let z=!1,tt=!1,Z=null,ct=null,rt=null;return{setReversed:function(ot){if(tt!==ot){let Ct=t.get("EXT_clip_control");ot?Ct.clipControlEXT(Ct.LOWER_LEFT_EXT,Ct.ZERO_TO_ONE_EXT):Ct.clipControlEXT(Ct.LOWER_LEFT_EXT,Ct.NEGATIVE_ONE_TO_ONE_EXT),tt=ot;let Zt=rt;rt=null,this.setClear(Zt)}},getReversed:function(){return tt},setTest:function(ot){ot?_t(s.DEPTH_TEST):qt(s.DEPTH_TEST)},setMask:function(ot){Z!==ot&&!z&&(s.depthMask(ot),Z=ot)},setFunc:function(ot){if(tt&&(ot=p0[ot]),ct!==ot){switch(ot){case So:s.depthFunc(s.NEVER);break;case wo:s.depthFunc(s.ALWAYS);break;case To:s.depthFunc(s.LESS);break;case tr:s.depthFunc(s.LEQUAL);break;case Eo:s.depthFunc(s.EQUAL);break;case Ao:s.depthFunc(s.GEQUAL);break;case Ro:s.depthFunc(s.GREATER);break;case Co:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ct=ot}},setLocked:function(ot){z=ot},setClear:function(ot){rt!==ot&&(rt=ot,tt&&(ot=1-ot),s.clearDepth(ot))},reset:function(){z=!1,Z=null,ct=null,rt=null,tt=!1}}}function i(){let z=!1,tt=null,Z=null,ct=null,rt=null,ot=null,Ct=null,Zt=null,st=null;return{setTest:function(Pt){z||(Pt?_t(s.STENCIL_TEST):qt(s.STENCIL_TEST))},setMask:function(Pt){tt!==Pt&&!z&&(s.stencilMask(Pt),tt=Pt)},setFunc:function(Pt,Kt,mt){(Z!==Pt||ct!==Kt||rt!==mt)&&(s.stencilFunc(Pt,Kt,mt),Z=Pt,ct=Kt,rt=mt)},setOp:function(Pt,Kt,mt){(ot!==Pt||Ct!==Kt||Zt!==mt)&&(s.stencilOp(Pt,Kt,mt),ot=Pt,Ct=Kt,Zt=mt)},setLocked:function(Pt){z=Pt},setClear:function(Pt){st!==Pt&&(s.clearStencil(Pt),st=Pt)},reset:function(){z=!1,tt=null,Z=null,ct=null,rt=null,ot=null,Ct=null,Zt=null,st=null}}}let r=new e,a=new n,o=new i,l={},c=new WeakMap,h={},f={},u={},d=new WeakMap,p=[],g=null,x=!1,m=null,_=null,v=null,y=null,b=null,w=null,M=null,T=new ft(0,0,0),P=0,R=!1,C=null,D=null,F=null,I=null,H=null,G=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,V=0,X=s.getParameter(s.VERSION);X.indexOf("WebGL")!==-1?(V=parseFloat(/^WebGL (\d)/.exec(X)[1]),B=V>=1):X.indexOf("OpenGL ES")!==-1&&(V=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),B=V>=2);let $=null,et={},Mt=s.getParameter(s.SCISSOR_BOX),Ht=s.getParameter(s.VIEWPORT),Q=new ve().fromArray(Mt),xt=new ve().fromArray(Ht);function St(z,tt,Z,ct){let rt=new Uint8Array(4),ot=s.createTexture();s.bindTexture(z,ot),s.texParameteri(z,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(z,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ct=0;Ct<Z;Ct++)z===s.TEXTURE_3D||z===s.TEXTURE_2D_ARRAY?s.texImage3D(tt,0,s.RGBA,1,1,ct,0,s.RGBA,s.UNSIGNED_BYTE,rt):s.texImage2D(tt+Ct,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,rt);return ot}let Nt={};Nt[s.TEXTURE_2D]=St(s.TEXTURE_2D,s.TEXTURE_2D,1),Nt[s.TEXTURE_CUBE_MAP]=St(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Nt[s.TEXTURE_2D_ARRAY]=St(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Nt[s.TEXTURE_3D]=St(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),_t(s.DEPTH_TEST),a.setFunc(tr),Pn(!1),De(Ih),_t(s.CULL_FACE),fn(Ui);function _t(z){h[z]!==!0&&(s.enable(z),h[z]=!0)}function qt(z){h[z]!==!1&&(s.disable(z),h[z]=!1)}function Xe(z,tt){return u[z]!==tt?(s.bindFramebuffer(z,tt),u[z]=tt,z===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=tt),z===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=tt),!0):!1}function Ft(z,tt){let Z=p,ct=!1;if(z){Z=d.get(tt),Z===void 0&&(Z=[],d.set(tt,Z));let rt=z.textures;if(Z.length!==rt.length||Z[0]!==s.COLOR_ATTACHMENT0){for(let ot=0,Ct=rt.length;ot<Ct;ot++)Z[ot]=s.COLOR_ATTACHMENT0+ot;Z.length=rt.length,ct=!0}}else Z[0]!==s.BACK&&(Z[0]=s.BACK,ct=!0);ct&&s.drawBuffers(Z)}function xe(z){return g!==z?(s.useProgram(z),g=z,!0):!1}let Me={[ki]:s.FUNC_ADD,[Bu]:s.FUNC_SUBTRACT,[ku]:s.FUNC_REVERSE_SUBTRACT};Me[Hu]=s.MIN,Me[Gu]=s.MAX;let ie={[la]:s.ZERO,[sl]:s.ONE,[Wu]:s.SRC_COLOR,[Nh]:s.SRC_ALPHA,[Ku]:s.SRC_ALPHA_SATURATE,[rl]:s.DST_COLOR,[Xu]:s.DST_ALPHA,[Vu]:s.ONE_MINUS_SRC_COLOR,[Dh]:s.ONE_MINUS_SRC_ALPHA,[qu]:s.ONE_MINUS_DST_COLOR,[Yu]:s.ONE_MINUS_DST_ALPHA,[Zu]:s.CONSTANT_COLOR,[Ju]:s.ONE_MINUS_CONSTANT_COLOR,[$u]:s.CONSTANT_ALPHA,[ju]:s.ONE_MINUS_CONSTANT_ALPHA};function fn(z,tt,Z,ct,rt,ot,Ct,Zt,st,Pt){if(z===Ui){x===!0&&(qt(s.BLEND),x=!1);return}if(x===!1&&(_t(s.BLEND),x=!0),z!==il){if(z!==m||Pt!==R){if((_!==ki||b!==ki)&&(s.blendEquation(s.FUNC_ADD),_=ki,b=ki),Pt)switch(z){case ur:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Bi:s.blendFunc(s.ONE,s.ONE);break;case Ph:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Lh:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Gt("WebGLState: Invalid blending: ",z);break}else switch(z){case ur:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Bi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Ph:Gt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Lh:Gt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Gt("WebGLState: Invalid blending: ",z);break}v=null,y=null,w=null,M=null,T.set(0,0,0),P=0,m=z,R=Pt}return}rt=rt||tt,ot=ot||Z,Ct=Ct||ct,(tt!==_||rt!==b)&&(s.blendEquationSeparate(Me[tt],Me[rt]),_=tt,b=rt),(Z!==v||ct!==y||ot!==w||Ct!==M)&&(s.blendFuncSeparate(ie[Z],ie[ct],ie[ot],ie[Ct]),v=Z,y=ct,w=ot,M=Ct),(Zt.equals(T)===!1||st!==P)&&(s.blendColor(Zt.r,Zt.g,Zt.b,st),T.copy(Zt),P=st),m=z,R=!1}function Ze(z,tt){z.side===_n?qt(s.CULL_FACE):_t(s.CULL_FACE);let Z=z.side===dn;tt&&(Z=!Z),Pn(Z),z.blending===ur&&z.transparent===!1?fn(Ui):fn(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),a.setFunc(z.depthFunc),a.setTest(z.depthTest),a.setMask(z.depthWrite),r.setMask(z.colorWrite);let ct=z.stencilWrite;o.setTest(ct),ct&&(o.setMask(z.stencilWriteMask),o.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),o.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),tn(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?_t(s.SAMPLE_ALPHA_TO_COVERAGE):qt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Pn(z){C!==z&&(z?s.frontFace(s.CW):s.frontFace(s.CCW),C=z)}function De(z){z!==Ou?(_t(s.CULL_FACE),z!==D&&(z===Ih?s.cullFace(s.BACK):z===Uu?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):qt(s.CULL_FACE),D=z}function fi(z){z!==F&&(B&&s.lineWidth(z),F=z)}function tn(z,tt,Z){z?(_t(s.POLYGON_OFFSET_FILL),(I!==tt||H!==Z)&&(I=tt,H=Z,a.getReversed()&&(tt=-tt,Z=-Z),s.polygonOffset(tt,Z))):qt(s.POLYGON_OFFSET_FILL)}function Gn(z){z?_t(s.SCISSOR_TEST):qt(s.SCISSOR_TEST)}function Wn(z){z===void 0&&(z=s.TEXTURE0+G-1),$!==z&&(s.activeTexture(z),$=z)}function Vn(z,tt,Z){Z===void 0&&($===null?Z=s.TEXTURE0+G-1:Z=$);let ct=et[Z];ct===void 0&&(ct={type:void 0,texture:void 0},et[Z]=ct),(ct.type!==z||ct.texture!==tt)&&($!==Z&&(s.activeTexture(Z),$=Z),s.bindTexture(z,tt||Nt[z]),ct.type=z,ct.texture=tt)}function k(){let z=et[$];z!==void 0&&z.type!==void 0&&(s.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function Xn(){try{s.compressedTexImage2D(...arguments)}catch(z){Gt("WebGLState:",z)}}function Pe(){try{s.compressedTexImage3D(...arguments)}catch(z){Gt("WebGLState:",z)}}function Le(){try{s.texSubImage2D(...arguments)}catch(z){Gt("WebGLState:",z)}}function pt(){try{s.texSubImage3D(...arguments)}catch(z){Gt("WebGLState:",z)}}function Je(){try{s.compressedTexSubImage2D(...arguments)}catch(z){Gt("WebGLState:",z)}}function Dt(){try{s.compressedTexSubImage3D(...arguments)}catch(z){Gt("WebGLState:",z)}}function Vt(){try{s.texStorage2D(...arguments)}catch(z){Gt("WebGLState:",z)}}function L(){try{s.texStorage3D(...arguments)}catch(z){Gt("WebGLState:",z)}}function E(){try{s.texImage2D(...arguments)}catch(z){Gt("WebGLState:",z)}}function Y(){try{s.texImage3D(...arguments)}catch(z){Gt("WebGLState:",z)}}function it(z){return f[z]!==void 0?f[z]:s.getParameter(z)}function nt(z,tt){f[z]!==tt&&(s.pixelStorei(z,tt),f[z]=tt)}function at(z){Q.equals(z)===!1&&(s.scissor(z.x,z.y,z.z,z.w),Q.copy(z))}function ut(z){xt.equals(z)===!1&&(s.viewport(z.x,z.y,z.z,z.w),xt.copy(z))}function J(z,tt){let Z=c.get(tt);Z===void 0&&(Z=new WeakMap,c.set(tt,Z));let ct=Z.get(z);ct===void 0&&(ct=s.getUniformBlockIndex(tt,z.name),s.uniformBlockBinding(tt,ct,ct),Z.set(z,ct))}function j(z,tt,Z){let rt=c.get(tt).get(z);l[rt]!==Z&&(s.bindBufferBase(s.UNIFORM_BUFFER,rt,Z),l[rt]=Z)}function lt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},f={},$=null,et={},u={},l={},d=new WeakMap,p=[],g=null,x=!1,m=null,_=null,v=null,y=null,b=null,w=null,M=null,T=new ft(0,0,0),P=0,R=!1,C=null,D=null,F=null,I=null,H=null,Q.set(0,0,s.canvas.width,s.canvas.height),xt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:_t,disable:qt,bindFramebuffer:Xe,drawBuffers:Ft,useProgram:xe,setBlending:fn,setMaterial:Ze,setFlipSided:Pn,setCullFace:De,setLineWidth:fi,setPolygonOffset:tn,setScissorTest:Gn,activeTexture:Wn,bindTexture:Vn,unbindTexture:k,compressedTexImage2D:Xn,compressedTexImage3D:Pe,texImage2D:E,texImage3D:Y,pixelStorei:nt,getParameter:it,updateUBOMapping:J,uniformBlockBinding:j,texStorage2D:Vt,texStorage3D:L,texSubImage2D:Le,texSubImage3D:pt,compressedTexSubImage2D:Je,compressedTexSubImage3D:Dt,scissor:at,viewport:ut,reset:lt}}function B_(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Lt,h=new WeakMap,f=new Set,u,d=new WeakMap,p=new Set,g=new FinalizationRegistry(L=>p.delete(L)),x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(L,E){return x?new OffscreenCanvas(L,E):Gr("canvas")}function _(L,E,Y){let it=1,nt=Vt(L);if((nt.width>Y||nt.height>Y)&&(it=Y/Math.max(nt.width,nt.height)),it<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let at=Math.floor(it*nt.width),ut=Math.floor(it*nt.height);u===void 0&&(u=m(at,ut));let J=E?m(at,ut):u;return J.width=at,J.height=ut,J.getContext("2d").drawImage(L,0,0,at,ut),zt("WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+at+"x"+ut+")."),J}else return"data"in L&&zt("WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),L;return L}function v(L){return L.generateMipmaps}function y(L){s.generateMipmap(L)}function b(L){return L.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?s.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function w(L,E,Y,it,nt,at=!1){if(L!==null){if(s[L]!==void 0)return s[L];zt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let ut;it&&(ut=t.get("EXT_texture_norm16"),ut||zt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=E;if(E===s.RED&&(Y===s.FLOAT&&(J=s.R32F),Y===s.HALF_FLOAT&&(J=s.R16F),Y===s.UNSIGNED_BYTE&&(J=s.R8),Y===s.UNSIGNED_SHORT&&ut&&(J=ut.R16_EXT),Y===s.SHORT&&ut&&(J=ut.R16_SNORM_EXT)),E===s.RED_INTEGER&&(Y===s.UNSIGNED_BYTE&&(J=s.R8UI),Y===s.UNSIGNED_SHORT&&(J=s.R16UI),Y===s.UNSIGNED_INT&&(J=s.R32UI),Y===s.BYTE&&(J=s.R8I),Y===s.SHORT&&(J=s.R16I),Y===s.INT&&(J=s.R32I)),E===s.RG&&(Y===s.FLOAT&&(J=s.RG32F),Y===s.HALF_FLOAT&&(J=s.RG16F),Y===s.UNSIGNED_BYTE&&(J=s.RG8),Y===s.UNSIGNED_SHORT&&ut&&(J=ut.RG16_EXT),Y===s.SHORT&&ut&&(J=ut.RG16_SNORM_EXT)),E===s.RG_INTEGER&&(Y===s.UNSIGNED_BYTE&&(J=s.RG8UI),Y===s.UNSIGNED_SHORT&&(J=s.RG16UI),Y===s.UNSIGNED_INT&&(J=s.RG32UI),Y===s.BYTE&&(J=s.RG8I),Y===s.SHORT&&(J=s.RG16I),Y===s.INT&&(J=s.RG32I)),E===s.RGB_INTEGER&&(Y===s.UNSIGNED_BYTE&&(J=s.RGB8UI),Y===s.UNSIGNED_SHORT&&(J=s.RGB16UI),Y===s.UNSIGNED_INT&&(J=s.RGB32UI),Y===s.BYTE&&(J=s.RGB8I),Y===s.SHORT&&(J=s.RGB16I),Y===s.INT&&(J=s.RGB32I)),E===s.RGBA_INTEGER&&(Y===s.UNSIGNED_BYTE&&(J=s.RGBA8UI),Y===s.UNSIGNED_SHORT&&(J=s.RGBA16UI),Y===s.UNSIGNED_INT&&(J=s.RGBA32UI),Y===s.BYTE&&(J=s.RGBA8I),Y===s.SHORT&&(J=s.RGBA16I),Y===s.INT&&(J=s.RGBA32I)),E===s.RGB&&(Y===s.UNSIGNED_SHORT&&ut&&(J=ut.RGB16_EXT),Y===s.SHORT&&ut&&(J=ut.RGB16_SNORM_EXT),Y===s.UNSIGNED_INT_5_9_9_9_REV&&(J=s.RGB9_E5),Y===s.UNSIGNED_INT_10F_11F_11F_REV&&(J=s.R11F_G11F_B10F)),E===s.RGBA){let j=at?Hr:te.getTransfer(nt);Y===s.FLOAT&&(J=s.RGBA32F),Y===s.HALF_FLOAT&&(J=s.RGBA16F),Y===s.UNSIGNED_BYTE&&(J=j===pe?s.SRGB8_ALPHA8:s.RGBA8),Y===s.UNSIGNED_SHORT&&ut&&(J=ut.RGBA16_EXT),Y===s.SHORT&&ut&&(J=ut.RGBA16_SNORM_EXT),Y===s.UNSIGNED_SHORT_4_4_4_4&&(J=s.RGBA4),Y===s.UNSIGNED_SHORT_5_5_5_1&&(J=s.RGB5_A1)}return(J===s.R16F||J===s.R32F||J===s.RG16F||J===s.RG32F||J===s.RGBA16F||J===s.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function M(L,E){let Y;return L?E===null||E===si||E===Ps?Y=s.DEPTH24_STENCIL8:E===Zn?Y=s.DEPTH32F_STENCIL8:E===pr&&(Y=s.DEPTH24_STENCIL8,zt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===si||E===Ps?Y=s.DEPTH_COMPONENT24:E===Zn?Y=s.DEPTH_COMPONENT32F:E===pr&&(Y=s.DEPTH_COMPONENT16),Y}function T(L,E){return v(L)===!0||L.isFramebufferTexture&&L.minFilter!==an&&L.minFilter!==He?Math.log2(Math.max(E.width,E.height))+1:L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?E.mipmaps.length:1}function P(L){let E=new WeakRef(L);n.get(L).__ref=E,p.add(E),g.register(L,E,E)}function R(L){let E=n.get(L).__ref;E!==void 0&&(p.delete(E),g.unregister(E))}function C(L){F(L.target)}function D(L){I(L.target)}function F(L){L.removeEventListener("dispose",C),R(L),G(L),L.isVideoTexture&&h.delete(L),L.isHTMLTexture&&f.delete(L)}function I(L){L.removeEventListener("dispose",D),R(L),V(L)}function H(){for(let L of p){let E=L.deref();E!==void 0&&(E.isRenderTarget===!0?I(E):F(E))}p.clear(),f.clear()}function G(L){let E=n.get(L);if(E.__webglInit===void 0)return;let Y=L.source,it=d.get(Y);if(it){let nt=it[E.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&B(L),Object.keys(it).length===0&&d.delete(Y)}n.remove(L)}function B(L){let E=n.get(L);s.deleteTexture(E.__webglTexture);let Y=L.source,it=d.get(Y);delete it[E.__cacheKey],a.memory.textures--}function V(L){let E=n.get(L);E.__depthDisposeCallback&&E.__depthDisposeCallback();let Y=L.depthTexture;if(Y&&Y.renderTarget===L&&F(Y),L.isWebGLCubeRenderTarget)for(let nt=0;nt<6;nt++){if(Array.isArray(E.__webglFramebuffer[nt]))for(let at=0;at<E.__webglFramebuffer[nt].length;at++)s.deleteFramebuffer(E.__webglFramebuffer[nt][at]);else s.deleteFramebuffer(E.__webglFramebuffer[nt]);E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer[nt])}else{if(Array.isArray(E.__webglFramebuffer))for(let nt=0;nt<E.__webglFramebuffer.length;nt++)s.deleteFramebuffer(E.__webglFramebuffer[nt]);else s.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&s.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let nt=0;nt<E.__webglColorRenderbuffer.length;nt++)E.__webglColorRenderbuffer[nt]&&s.deleteRenderbuffer(E.__webglColorRenderbuffer[nt]);E.__webglDepthRenderbuffer&&s.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let it=L.textures;for(let nt=0,at=it.length;nt<at;nt++){let ut=n.get(it[nt]);ut.__webglTexture&&(s.deleteTexture(ut.__webglTexture),a.memory.textures--),n.remove(it[nt])}n.remove(L)}let X=0;function $(){X=0}function et(){return X}function Mt(L){X=L}function Ht(){let L=X;return L>=i.maxTextures&&zt("WebGLTextures: Trying to use "+(L+1)+" texture units while this GPU supports only "+i.maxTextures),X+=1,L}function Q(L){let E=[];return E.push(L.wrapS),E.push(L.wrapT),E.push(L.wrapR||0),E.push(L.magFilter),E.push(L.minFilter),E.push(L.anisotropy),E.push(L.internalFormat),E.push(L.format),E.push(L.type),E.push(L.generateMipmaps),E.push(L.mipmapsAutoUpdate),E.push(L.premultiplyAlpha),E.push(L.flipY),E.push(L.unpackAlignment),E.push(L.colorSpace),E.join()}function xt(L,E){let Y=n.get(L);if(L.isVideoTexture&&Je(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&Y.__version!==L.version){let it=L.image;if(it===null)zt("WebGLRenderer: Texture marked for update but no image data found.");else if(it.complete===!1)zt("WebGLRenderer: Texture marked for update but image is incomplete");else{Ze(Y,L,E);return}}else L.isExternalTexture&&(Y.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,Y.__webglTexture,s.TEXTURE0+E)}function St(L,E){let Y=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&Y.__version!==L.version){Ze(Y,L,E);return}else L.isExternalTexture&&(Y.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,Y.__webglTexture,s.TEXTURE0+E)}function Nt(L,E){let Y=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&Y.__version!==L.version){Ze(Y,L,E);return}e.bindTexture(s.TEXTURE_3D,Y.__webglTexture,s.TEXTURE0+E)}function _t(L,E){let Y=n.get(L);if(L.version>0&&Y.__version!==L.version){Pn(Y,L,E);return}e.bindTexture(s.TEXTURE_CUBE_MAP,Y.__webglTexture,s.TEXTURE0+E)}let qt={[Ts]:s.REPEAT,[di]:s.CLAMP_TO_EDGE,[Io]:s.MIRRORED_REPEAT},Xe={[an]:s.NEAREST,[e0]:s.NEAREST_MIPMAP_NEAREST,[ma]:s.NEAREST_MIPMAP_LINEAR,[He]:s.LINEAR,[ll]:s.LINEAR_MIPMAP_NEAREST,[vn]:s.LINEAR_MIPMAP_LINEAR},Ft={[r0]:s.NEVER,[Xh]:s.ALWAYS,[a0]:s.LESS,[Wh]:s.LEQUAL,[o0]:s.EQUAL,[Vh]:s.GEQUAL,[l0]:s.GREATER,[c0]:s.NOTEQUAL};function xe(L,E){if(E.type===Zn&&t.has("OES_texture_float_linear")===!1&&(E.magFilter===He||E.magFilter===ll||E.magFilter===ma||E.magFilter===vn||E.minFilter===He||E.minFilter===ll||E.minFilter===ma||E.minFilter===vn)&&zt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(L,s.TEXTURE_WRAP_S,qt[E.wrapS]),s.texParameteri(L,s.TEXTURE_WRAP_T,qt[E.wrapT]),(L===s.TEXTURE_3D||L===s.TEXTURE_2D_ARRAY)&&s.texParameteri(L,s.TEXTURE_WRAP_R,qt[E.wrapR]),s.texParameteri(L,s.TEXTURE_MAG_FILTER,Xe[E.magFilter]),s.texParameteri(L,s.TEXTURE_MIN_FILTER,Xe[E.minFilter]),E.compareFunction&&(s.texParameteri(L,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(L,s.TEXTURE_COMPARE_FUNC,Ft[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===an||E.minFilter!==ma&&E.minFilter!==vn||E.type===Zn&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let Y=t.get("EXT_texture_filter_anisotropic");s.texParameterf(L,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,i.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function Me(L,E){let Y=!1;L.__webglInit===void 0&&(L.__webglInit=!0,E.addEventListener("dispose",C),P(E));let it=E.source,nt=d.get(it);nt===void 0&&(nt={},d.set(it,nt));let at=Q(E);if(at!==L.__cacheKey){nt[at]===void 0&&(nt[at]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,Y=!0),nt[at].usedTimes++;let ut=nt[L.__cacheKey];ut!==void 0&&(nt[L.__cacheKey].usedTimes--,ut.usedTimes===0&&B(E)),L.__cacheKey=at,L.__webglTexture=nt[at].texture}return Y}function ie(L,E,Y){return Math.floor(Math.floor(L/Y)/E)}function fn(L,E,Y,it){let at=L.updateRanges;if(at.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,E.width,E.height,Y,it,E.data);else{at.sort((z,tt)=>z.start-tt.start);let ut=0;for(let z=1;z<at.length;z++){let tt=at[ut],Z=at[z],ct=tt.start+tt.count,rt=ie(Z.start,E.width,4),ot=ie(tt.start,E.width,4);Z.start<=ct+1&&rt===ot&&ie(Z.start+Z.count-1,E.width,4)===rt?tt.count=Math.max(tt.count,Z.start+Z.count-tt.start):(++ut,at[ut]=Z)}at.length=ut+1;let J=e.getParameter(s.UNPACK_ROW_LENGTH),j=e.getParameter(s.UNPACK_SKIP_PIXELS),lt=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,E.width);for(let z=0,tt=at.length;z<tt;z++){let Z=at[z],ct=Math.floor(Z.start/4),rt=Math.ceil(Z.count/4),ot=ct%E.width,Ct=Math.floor(ct/E.width),Zt=rt,st=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,ot),e.pixelStorei(s.UNPACK_SKIP_ROWS,Ct),e.texSubImage2D(s.TEXTURE_2D,0,ot,Ct,Zt,st,Y,it,E.data)}L.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,J),e.pixelStorei(s.UNPACK_SKIP_PIXELS,j),e.pixelStorei(s.UNPACK_SKIP_ROWS,lt)}}function Ze(L,E,Y){let it=s.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(it=s.TEXTURE_2D_ARRAY),E.isData3DTexture&&(it=s.TEXTURE_3D);let nt=Me(L,E),at=E.source;e.bindTexture(it,L.__webglTexture,s.TEXTURE0+Y);let ut=n.get(at);if(at.version!==ut.__version||nt===!0){if(e.activeTexture(s.TEXTURE0+Y),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){let st=te.getPrimaries(te.workingColorSpace),Pt=E.colorSpace===Gi?null:te.getPrimaries(E.colorSpace),Kt=E.colorSpace===Gi||st===Pt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Kt)}e.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment);let j=_(E.image,!1,i.maxTextureSize);j=Dt(E,j);let lt=r.convert(E.format,E.colorSpace),z=r.convert(E.type),tt=w(E.internalFormat,lt,z,E.normalized,E.colorSpace,E.isVideoTexture);xe(it,E);let Z,ct=E.mipmaps,rt=E.isVideoTexture!==!0,ot=ut.__version===void 0||nt===!0,Ct=at.dataReady,Zt=T(E,j);if(E.isDepthTexture)tt=M(E.format===Hi,E.type),ot&&(rt?e.texStorage2D(s.TEXTURE_2D,1,tt,j.width,j.height):e.texImage2D(s.TEXTURE_2D,0,tt,j.width,j.height,0,lt,z,null));else if(E.isDataTexture)if(ct.length>0){rt&&ot&&e.texStorage2D(s.TEXTURE_2D,Zt,tt,ct[0].width,ct[0].height);for(let st=0,Pt=ct.length;st<Pt;st++)Z=ct[st],rt?Ct&&e.texSubImage2D(s.TEXTURE_2D,st,0,0,Z.width,Z.height,lt,z,Z.data):e.texImage2D(s.TEXTURE_2D,st,tt,Z.width,Z.height,0,lt,z,Z.data);E.generateMipmaps=!1}else rt?(ot&&e.texStorage2D(s.TEXTURE_2D,Zt,tt,j.width,j.height),Ct&&fn(E,j,lt,z)):e.texImage2D(s.TEXTURE_2D,0,tt,j.width,j.height,0,lt,z,j.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){rt&&ot&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Zt,tt,ct[0].width,ct[0].height,j.depth);for(let st=0,Pt=ct.length;st<Pt;st++)if(Z=ct[st],E.format!==ri)if(lt!==null)if(rt){if(Ct)if(E.layerUpdates.size>0){let Kt=jh(Z.width,Z.height,E.format,E.type);for(let mt of E.layerUpdates){let _e=Z.data.subarray(mt*Kt/Z.data.BYTES_PER_ELEMENT,(mt+1)*Kt/Z.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,st,0,0,mt,Z.width,Z.height,1,lt,_e)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,st,0,0,0,Z.width,Z.height,j.depth,lt,Z.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,st,tt,Z.width,Z.height,j.depth,0,Z.data,0,0);else zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else rt?Ct&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,st,0,0,0,Z.width,Z.height,j.depth,lt,z,Z.data):e.texImage3D(s.TEXTURE_2D_ARRAY,st,tt,Z.width,Z.height,j.depth,0,lt,z,Z.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{rt&&ot&&e.texStorage2D(s.TEXTURE_2D,Zt,tt,ct[0].width,ct[0].height);for(let st=0,Pt=ct.length;st<Pt;st++)Z=ct[st],E.format!==ri?lt!==null?rt?Ct&&e.compressedTexSubImage2D(s.TEXTURE_2D,st,0,0,Z.width,Z.height,lt,Z.data):e.compressedTexImage2D(s.TEXTURE_2D,st,tt,Z.width,Z.height,0,Z.data):zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):rt?Ct&&e.texSubImage2D(s.TEXTURE_2D,st,0,0,Z.width,Z.height,lt,z,Z.data):e.texImage2D(s.TEXTURE_2D,st,tt,Z.width,Z.height,0,lt,z,Z.data)}else if(E.isDataArrayTexture)if(rt){if(ot&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Zt,tt,j.width,j.height,j.depth),Ct)if(E.layerUpdates.size>0){let st=jh(j.width,j.height,E.format,E.type);for(let Pt of E.layerUpdates){let Kt=j.data.subarray(Pt*st/j.data.BYTES_PER_ELEMENT,(Pt+1)*st/j.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Pt,j.width,j.height,1,lt,z,Kt)}E.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,lt,z,j.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,tt,j.width,j.height,j.depth,0,lt,z,j.data);else if(E.isData3DTexture)rt?(ot&&e.texStorage3D(s.TEXTURE_3D,Zt,tt,j.width,j.height,j.depth),Ct&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,lt,z,j.data)):e.texImage3D(s.TEXTURE_3D,0,tt,j.width,j.height,j.depth,0,lt,z,j.data);else if(E.isFramebufferTexture){if(ot)if(rt)e.texStorage2D(s.TEXTURE_2D,Zt,tt,j.width,j.height);else{let st=j.width,Pt=j.height;for(let Kt=0;Kt<Zt;Kt++)e.texImage2D(s.TEXTURE_2D,Kt,tt,st,Pt,0,lt,z,null),st>>=1,Pt>>=1}}else if(E.isHTMLTexture){if("texElementImage2D"in s){let st=s.canvas;if(st.hasAttribute("layoutsubtree")||st.setAttribute("layoutsubtree","true"),j.parentNode!==st){st.appendChild(j),f.add(E),st.onpaint=Pt=>{let Kt=Pt.changedElements;for(let mt of f)Kt.includes(mt.image)&&(mt.needsUpdate=!0)},st.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,j);else{let Kt=s.RGBA,mt=s.RGBA,_e=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Kt,mt,_e,j)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ct.length>0){if(rt&&ot){let st=Vt(ct[0]);e.texStorage2D(s.TEXTURE_2D,Zt,tt,st.width,st.height)}for(let st=0,Pt=ct.length;st<Pt;st++)Z=ct[st],rt?Ct&&e.texSubImage2D(s.TEXTURE_2D,st,0,0,lt,z,Z):e.texImage2D(s.TEXTURE_2D,st,tt,lt,z,Z);E.generateMipmaps=!1}else if(rt){if(ot){let st=Vt(j);e.texStorage2D(s.TEXTURE_2D,Zt,tt,st.width,st.height)}Ct&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,lt,z,j)}else e.texImage2D(s.TEXTURE_2D,0,tt,lt,z,j);v(E)&&E.mipmapsAutoUpdate===!0&&y(it),ut.__version=at.version,E.onUpdate&&E.onUpdate(E)}L.__version=E.version}function Pn(L,E,Y){if(E.image.length!==6)return;let it=Me(L,E),nt=E.source;e.bindTexture(s.TEXTURE_CUBE_MAP,L.__webglTexture,s.TEXTURE0+Y);let at=n.get(nt);if(nt.version!==at.__version||it===!0){e.activeTexture(s.TEXTURE0+Y);let ut=te.getPrimaries(te.workingColorSpace),J=E.colorSpace===Gi?null:te.getPrimaries(E.colorSpace),j=E.colorSpace===Gi||ut===J?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let lt=E.isCompressedTexture||E.image[0].isCompressedTexture,z=E.image[0]&&E.image[0].isDataTexture,tt=[];for(let mt=0;mt<6;mt++)!lt&&!z?tt[mt]=_(E.image[mt],!0,i.maxCubemapSize):tt[mt]=z?E.image[mt].image:E.image[mt],tt[mt]=Dt(E,tt[mt]);let Z=tt[0],ct=r.convert(E.format,E.colorSpace),rt=r.convert(E.type),ot=w(E.internalFormat,ct,rt,E.normalized,E.colorSpace),Ct=E.isVideoTexture!==!0,Zt=at.__version===void 0||it===!0,st=nt.dataReady,Pt=T(E,Z);xe(s.TEXTURE_CUBE_MAP,E);let Kt;if(E.isDepthTexture){if(ot=M(E.format===Hi,E.type),Zt)if(Ct)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,ot,Z.width,Z.height);else for(let mt=0;mt<6;mt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,ot,Z.width,Z.height,0,ct,rt,null)}else if(lt){Ct&&Zt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Pt,ot,Z.width,Z.height);for(let mt=0;mt<6;mt++){Kt=tt[mt].mipmaps;for(let _e=0;_e<Kt.length;_e++){let en=Kt[_e];E.format!==ri?ct!==null?Ct?st&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,_e,0,0,en.width,en.height,ct,en.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,_e,ot,en.width,en.height,0,en.data):zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ct?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,_e,0,0,en.width,en.height,ct,rt,en.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,_e,ot,en.width,en.height,0,ct,rt,en.data)}}}else{if(Kt=E.mipmaps,Ct&&Zt){Kt.length>0&&Pt++;let mt=Vt(tt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Pt,ot,mt.width,mt.height)}for(let mt=0;mt<6;mt++)if(z){Ct?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,0,0,tt[mt].width,tt[mt].height,ct,rt,tt[mt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,ot,tt[mt].width,tt[mt].height,0,ct,rt,tt[mt].data);for(let _e=0;_e<Kt.length;_e++){let Zi=Kt[_e].image[mt].image;Ct?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,_e+1,0,0,Zi.width,Zi.height,ct,rt,Zi.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,_e+1,ot,Zi.width,Zi.height,0,ct,rt,Zi.data)}}else{Ct?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,0,0,ct,rt,tt[mt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,ot,ct,rt,tt[mt]);for(let _e=0;_e<Kt.length;_e++){let en=Kt[_e];Ct?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,_e+1,0,0,ct,rt,en.image[mt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,_e+1,ot,ct,rt,en.image[mt])}}}v(E)&&E.mipmapsAutoUpdate===!0&&y(s.TEXTURE_CUBE_MAP),at.__version=nt.version,E.onUpdate&&E.onUpdate(E)}L.__version=E.version}function De(L,E,Y,it,nt,at){let ut=r.convert(Y.format,Y.colorSpace),J=r.convert(Y.type),j=w(Y.internalFormat,ut,J,Y.normalized,Y.colorSpace),lt=n.get(E),z=n.get(Y);if(z.__renderTarget=E,!lt.__hasExternalTextures){let tt=Math.max(1,E.width>>at),Z=Math.max(1,E.height>>at);nt===s.TEXTURE_3D||nt===s.TEXTURE_2D_ARRAY?e.texImage3D(nt,at,j,tt,Z,E.depth,0,ut,J,null):e.texImage2D(nt,at,j,tt,Z,0,ut,J,null)}e.bindFramebuffer(s.FRAMEBUFFER,L),pt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,it,nt,z.__webglTexture,0,Le(E)):(nt===s.TEXTURE_2D||nt>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,it,nt,z.__webglTexture,at),e.bindFramebuffer(s.FRAMEBUFFER,null)}function fi(L,E,Y){if(s.bindRenderbuffer(s.RENDERBUFFER,L),E.depthBuffer){let it=E.depthTexture,nt=it&&it.isDepthTexture?it.type:null,at=M(E.stencilBuffer,nt),ut=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;pt(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Le(E),at,E.width,E.height):Y?s.renderbufferStorageMultisample(s.RENDERBUFFER,Le(E),at,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,at,E.width,E.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ut,s.RENDERBUFFER,L)}else{let it=E.textures;for(let nt=0;nt<it.length;nt++){let at=it[nt],ut=r.convert(at.format,at.colorSpace),J=r.convert(at.type),j=w(at.internalFormat,ut,J,at.normalized,at.colorSpace);pt(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Le(E),j,E.width,E.height):Y?s.renderbufferStorageMultisample(s.RENDERBUFFER,Le(E),j,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,j,E.width,E.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function tn(L,E,Y){let it=E.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,L),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let nt=n.get(E.depthTexture);nt.__renderTarget=E;let at=it?E.depthTexture.image[0]:E.depthTexture.image;(!nt.__webglTexture||at.width!==E.width||at.height!==E.height)&&(at.width=E.width,at.height=E.height,E.depthTexture.needsUpdate=!0),it?_t(E.depthTexture,0):xt(E.depthTexture,0);let ut=nt.__webglTexture,J=Le(E),j=it?s.TEXTURE_CUBE_MAP_POSITIVE_X+Y:s.TEXTURE_2D,lt=E.depthTexture.format===Hi?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(E.depthTexture.format===Li)pt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,lt,j,ut,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,lt,j,ut,0);else if(E.depthTexture.format===Hi)pt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,lt,j,ut,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,lt,j,ut,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Gn(L){let E=n.get(L),Y=L.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==L.depthTexture){let it=L.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),it){let nt=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,it.removeEventListener("dispose",nt)};it.addEventListener("dispose",nt),E.__depthDisposeCallback=nt}E.__boundDepthTexture=it}if(L.depthTexture&&!E.__autoAllocateDepthBuffer)if(Y)for(let it=0;it<6;it++)tn(E.__webglFramebuffer[it],L,it);else L.texture.mipmaps.length>0?tn(E.__webglFramebuffer[0],L,0):tn(E.__webglFramebuffer,L,0);else if(Y){E.__webglDepthbuffer=[];for(let it=0;it<6;it++)if(e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[it]),E.__webglDepthbuffer[it]===void 0)E.__webglDepthbuffer[it]=s.createRenderbuffer(),fi(E.__webglDepthbuffer[it],L,!1);else{let nt=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,at=E.__webglDepthbuffer[it];s.bindRenderbuffer(s.RENDERBUFFER,at),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,at)}}else if(L.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=s.createRenderbuffer(),fi(E.__webglDepthbuffer,L,!1);else{let nt=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,at=E.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,at),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,at)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Wn(L,E,Y){let it=n.get(L);E!==void 0&&De(it.__webglFramebuffer,L,L.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),Y!==void 0&&Gn(L)}function Vn(L){let E=L.texture,Y=n.get(L),it=n.get(E);L.addEventListener("dispose",D),P(L);let nt=L.textures,at=L.isWebGLCubeRenderTarget===!0,ut=nt.length>1;if(ut||(it.__webglTexture===void 0&&(it.__webglTexture=s.createTexture()),it.__version=E.version,a.memory.textures++),at){Y.__webglFramebuffer=[];for(let J=0;J<6;J++)if(E.mipmaps.length>0){Y.__webglFramebuffer[J]=[];for(let j=0;j<E.mipmaps.length;j++)Y.__webglFramebuffer[J][j]=s.createFramebuffer()}else Y.__webglFramebuffer[J]=s.createFramebuffer()}else{if(E.mipmaps.length>0){Y.__webglFramebuffer=[];for(let J=0;J<E.mipmaps.length;J++)Y.__webglFramebuffer[J]=s.createFramebuffer()}else Y.__webglFramebuffer=s.createFramebuffer();if(ut)for(let J=0,j=nt.length;J<j;J++){let lt=n.get(nt[J]);lt.__webglTexture===void 0&&(lt.__webglTexture=s.createTexture(),a.memory.textures++)}if(L.samples>0&&pt(L)===!1){Y.__webglMultisampledFramebuffer=s.createFramebuffer(),Y.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,Y.__webglMultisampledFramebuffer);for(let J=0;J<nt.length;J++){let j=nt[J];Y.__webglColorRenderbuffer[J]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,Y.__webglColorRenderbuffer[J]);let lt=r.convert(j.format,j.colorSpace),z=r.convert(j.type),tt=w(j.internalFormat,lt,z,j.normalized,j.colorSpace,L.isXRRenderTarget===!0),Z=Le(L);s.renderbufferStorageMultisample(s.RENDERBUFFER,Z,tt,L.width,L.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+J,s.RENDERBUFFER,Y.__webglColorRenderbuffer[J])}s.bindRenderbuffer(s.RENDERBUFFER,null),L.depthBuffer&&(Y.__webglDepthRenderbuffer=s.createRenderbuffer(),fi(Y.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(at){e.bindTexture(s.TEXTURE_CUBE_MAP,it.__webglTexture),xe(s.TEXTURE_CUBE_MAP,E);for(let J=0;J<6;J++)if(E.mipmaps.length>0)for(let j=0;j<E.mipmaps.length;j++)De(Y.__webglFramebuffer[J][j],L,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+J,j);else De(Y.__webglFramebuffer[J],L,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);v(E)?y(s.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}else if(ut){for(let J=0,j=nt.length;J<j;J++){let lt=nt[J],z=n.get(lt),tt=s.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(tt=L.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(tt,z.__webglTexture),xe(tt,lt),De(Y.__webglFramebuffer,L,lt,s.COLOR_ATTACHMENT0+J,tt,0),v(lt)&&y(tt)}e.unbindTexture()}else{let J=s.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(J=L.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(J,it.__webglTexture),xe(J,E),E.mipmaps.length>0)for(let j=0;j<E.mipmaps.length;j++)De(Y.__webglFramebuffer[j],L,E,s.COLOR_ATTACHMENT0,J,j);else De(Y.__webglFramebuffer,L,E,s.COLOR_ATTACHMENT0,J,0);v(E)?y(J):E.mipmaps.length>0&&s.texParameteri(J,s.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}L.depthBuffer&&Gn(L)}function k(L){let E=L.textures;for(let Y=0,it=E.length;Y<it;Y++){let nt=E[Y];if(v(nt)&&nt.mipmapsAutoUpdate===!0){let at=b(L),ut=n.get(nt).__webglTexture;e.bindTexture(at,ut),y(at),e.unbindTexture()}}}let Xn=[];function Pe(L){if(L.samples>0){if(pt(L)===!1){let E=L.textures,Y=L.width,it=L.height,nt=s.COLOR_BUFFER_BIT,at=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=n.get(L),J=E.length>1;if(J)for(let lt=0;lt<E.length;lt++)e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer),L.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let lt=0;lt<E.length;lt++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(nt|=s.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(nt|=s.STENCIL_BUFFER_BIT)),J){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ut.__webglColorRenderbuffer[lt]);let z=n.get(E[lt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,z,0)}s.blitFramebuffer(0,0,Y,it,0,0,Y,it,nt,s.NEAREST),l===!0&&(Xn.length=0,Xn.push(s.COLOR_ATTACHMENT0+lt),L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&Xn.push(at),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Xn))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),J)for(let lt=0;lt<E.length;lt++){e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.RENDERBUFFER,ut.__webglColorRenderbuffer[lt]);let z=n.get(E[lt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.TEXTURE_2D,z,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&l){let E=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[E])}}}function Le(L){return Math.min(i.maxSamples,L.samples)}function pt(L){let E=n.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Je(L){let E=a.render.frame;h.get(L)!==E&&(h.set(L,E),L.update())}function Dt(L,E){let Y=L.colorSpace,it=L.format,nt=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||Y!==kr&&Y!==Gi&&(te.getTransfer(Y)===pe?(it!==ri||nt!==yn)&&zt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Gt("WebGLTextures: Unsupported texture color space:",Y)),E}function Vt(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=Ht,this.resetTextureUnits=$,this.getTextureUnits=et,this.setTextureUnits=Mt,this.setTexture2D=xt,this.setTexture2DArray=St,this.setTexture3D=Nt,this.setTextureCube=_t,this.rebindTextures=Wn,this.setupRenderTarget=Vn,this.updateRenderTargetMipmap=k,this.updateMultisampleRenderTarget=Pe,this.setupDepthRenderbuffer=Gn,this.setupFrameBufferTexture=De,this.useMultisampledRTT=pt,this.dispose=H}function k_(s,t){function e(n,i=Gi){let r,a=te.getTransfer(i);if(n===yn)return s.UNSIGNED_BYTE;if(n===hl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===fl)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Bh)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===kh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Oh)return s.BYTE;if(n===Uh)return s.SHORT;if(n===pr)return s.UNSIGNED_SHORT;if(n===cl)return s.INT;if(n===si)return s.UNSIGNED_INT;if(n===Zn)return s.FLOAT;if(n===Ke)return s.HALF_FLOAT;if(n===Hh)return s.ALPHA;if(n===Gh)return s.RGB;if(n===ri)return s.RGBA;if(n===Li)return s.DEPTH_COMPONENT;if(n===Hi)return s.DEPTH_STENCIL;if(n===mr)return s.RED;if(n===ul)return s.RED_INTEGER;if(n===hs)return s.RG;if(n===dl)return s.RG_INTEGER;if(n===pl)return s.RGBA_INTEGER;if(n===ga||n===xa||n===_a||n===va)if(a===pe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ga)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===_a)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===va)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ga)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===xa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===_a)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===va)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ml||n===gl||n===xl||n===_l)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ml)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===gl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===xl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===_l)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===vl||n===yl||n===Ml||n===bl||n===Sl||n===ya||n===wl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===vl||n===yl)return a===pe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ml)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===bl)return r.COMPRESSED_R11_EAC;if(n===Sl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===ya)return r.COMPRESSED_RG11_EAC;if(n===wl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Tl||n===El||n===Al||n===Rl||n===Cl||n===Il||n===Pl||n===Ll||n===Nl||n===Dl||n===zl||n===Fl||n===Ol||n===Ul)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Tl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===El)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Al)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Rl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Cl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Il)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Pl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ll)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Nl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Dl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===zl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Fl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ol)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ul)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Bl||n===kl||n===Hl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Bl)return a===pe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===kl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Hl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Gl||n===Wl||n===Ma||n===Vl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Gl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Wl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ma)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Vl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ps?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var H_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,G_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,df=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new $r(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new ge({vertexShader:H_,fragmentShader:G_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ye(new Oi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},pf=class extends pi{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,f=null,u=null,d=null,p=null,g=typeof XRWebGLBinding<"u",x=new df,m={},_=e.getContextAttributes(),v=null,y=null,b=[],w=[],M=new Lt,T=null,P=null,R=new rn;R.viewport=new ve;let C=new rn;C.viewport=new ve;let D=[R,C],F=new tl,I=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let xt=b[Q];return xt===void 0&&(xt=new sr,b[Q]=xt),xt.getTargetRaySpace()},this.getControllerGrip=function(Q){let xt=b[Q];return xt===void 0&&(xt=new sr,b[Q]=xt),xt.getGripSpace()},this.getHand=function(Q){let xt=b[Q];return xt===void 0&&(xt=new sr,b[Q]=xt),xt.getHandSpace()};function G(Q){let xt=w.indexOf(Q.inputSource);if(xt===-1)return;let St=b[xt];St!==void 0&&(St.update(Q.inputSource,Q.frame,c||a),St.dispatchEvent({type:Q.type,data:Q.inputSource}))}function B(){i.removeEventListener("select",G),i.removeEventListener("selectstart",G),i.removeEventListener("selectend",G),i.removeEventListener("squeeze",G),i.removeEventListener("squeezestart",G),i.removeEventListener("squeezeend",G),i.removeEventListener("end",B),i.removeEventListener("inputsourceschange",V);for(let Q=0;Q<b.length;Q++){let xt=w[Q];xt!==null&&(w[Q]=null,b[Q].disconnect(xt))}I=null,H=null,x.reset();for(let Q in m)delete m[Q];if(t.setRenderTarget(v),d=null,u=null,f=null,i=null,y=null,Ht.stop(),n.isPresenting=!1,t.setPixelRatio(T),t.setSize(M.width,M.height,!1),P!==null){let Q=P.camera;Q.fov=P.fov,Q.zoom=P.zoom,Q.updateProjectionMatrix(),P=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){r=Q,n.isPresenting===!0&&zt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){o=Q,n.isPresenting===!0&&zt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f===null&&g&&(f=new XRWebGLBinding(i,e)),f},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(Q){if(i=Q,i!==null){if(v=t.getRenderTarget(),i.addEventListener("select",G),i.addEventListener("selectstart",G),i.addEventListener("selectend",G),i.addEventListener("squeeze",G),i.addEventListener("squeezestart",G),i.addEventListener("squeezeend",G),i.addEventListener("end",B),i.addEventListener("inputsourceschange",V),_.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(M),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let St=null,Nt=null,_t=null;_.depth&&(_t=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,St=_.stencil?Hi:Li,Nt=_.stencil?Ps:si);let qt={colorFormat:e.RGBA8,depthFormat:_t,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(qt),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),y=new ke(u.textureWidth,u.textureHeight,{format:ri,type:yn,depthTexture:new Fi(u.textureWidth,u.textureHeight,Nt,void 0,void 0,void 0,void 0,void 0,void 0,St),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let St={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,e,St),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new ke(d.framebufferWidth,d.framebufferHeight,{format:ri,type:yn,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),Ht.setContext(i),Ht.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function V(Q){for(let xt=0;xt<Q.removed.length;xt++){let St=Q.removed[xt],Nt=w.indexOf(St);Nt>=0&&(w[Nt]=null,b[Nt].disconnect(St))}for(let xt=0;xt<Q.added.length;xt++){let St=Q.added[xt],Nt=w.indexOf(St);if(Nt===-1){for(let qt=0;qt<b.length;qt++)if(qt>=w.length){w.push(St),Nt=qt;break}else if(w[qt]===null){w[qt]=St,Nt=qt;break}if(Nt===-1)break}let _t=b[Nt];_t&&_t.connect(St)}}function X(Q,xt){xt===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(xt.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(i===null)return;let xt=Q.near,St=Q.far;x.texture!==null&&(x.depthNear>0&&(xt=x.depthNear),x.depthFar>0&&(St=x.depthFar)),F.near=C.near=R.near=xt,F.far=C.far=R.far=St,(I!==F.near||H!==F.far)&&(i.updateRenderState({depthNear:F.near,depthFar:F.far}),I=F.near,H=F.far),F.layers.mask=Q.layers.mask|6,R.layers.mask=F.layers.mask&-5,C.layers.mask=F.layers.mask&-3;let Nt=Q.parent,_t=F.cameras;X(F,Nt);for(let qt=0;qt<_t.length;qt++)X(_t[qt],Nt);F.projectionMatrix.copy(R.projectionMatrix),F.projectionMatrixInverse.copy(R.projectionMatrixInverse),P===null&&Q.isPerspectiveCamera&&(P={camera:Q,fov:Q.fov,zoom:Q.zoom}),$(Q,F,Nt)};function $(Q,xt,St){St===null?Q.matrix.copy(xt.matrixWorld):(Q.matrix.copy(St.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(xt.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(xt.projectionMatrix),Q.projectionMatrixInverse.copy(xt.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=Lo*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return F},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(Q){l=Q,u!==null&&(u.fixedFoveation=Q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Q)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(F)},this.getCameraTexture=function(Q){return m[Q]};let et=null;function Mt(Q,xt){if(h=xt.getViewerPose(c||a),p=xt,h!==null){let St=h.views;d!==null&&(t.setRenderTargetFramebuffer(y,d.framebuffer),t.setRenderTarget(y));let Nt=!1;St.length!==F.cameras.length&&(F.cameras.length=0,Nt=!0);for(let Ft=0;Ft<St.length;Ft++){let xe=St[Ft],Me=null;if(d!==null)Me=d.getViewport(xe);else{let fn=f.getViewSubImage(u,xe);Me=fn.viewport,Ft===0&&(t.setRenderTargetTextures(y,fn.colorTexture,fn.depthStencilTexture),t.setRenderTarget(y))}let ie=D[Ft];ie===void 0&&(ie=new rn,ie.layers.enable(Ft),ie.viewport=new ve,D[Ft]=ie),ie.matrix.fromArray(xe.transform.matrix),ie.matrix.decompose(ie.position,ie.quaternion,ie.scale),ie.projectionMatrix.fromArray(xe.projectionMatrix),ie.projectionMatrixInverse.copy(ie.projectionMatrix).invert(),ie.viewport.set(Me.x,Me.y,Me.width,Me.height),Ft===0&&(F.matrix.copy(ie.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale)),Nt===!0&&F.cameras.push(ie)}let _t=i.enabledFeatures;if(_t&&_t.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&g){f=n.getBinding();let Ft=f.getDepthInformation(St[0]);Ft&&Ft.isValid&&Ft.texture&&x.init(Ft,i.renderState)}if(_t&&_t.includes("camera-access")&&g){t.state.unbindTexture(),f=n.getBinding();for(let Ft=0;Ft<St.length;Ft++){let xe=St[Ft].camera;if(xe){let Me=m[xe];Me||(Me=new $r,m[xe]=Me);let ie=f.getCameraImage(xe);Me.sourceTexture=ie}}}}for(let St=0;St<b.length;St++){let Nt=w[St],_t=b[St];Nt!==null&&_t!==void 0&&_t.update(Nt,xt,c||a)}et&&et(Q,xt),xt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:xt}),p=null}let Ht=new k0;Ht.setAnimationLoop(Mt),this.setAnimationLoop=function(Q){et=Q},this.dispose=function(){}}},W_=new de,J0=new Wt;J0.set(-1,0,0,0,1,0,0,0,1);function V_(s,t){function e(x,m){x.matrixAutoUpdate===!0&&x.updateMatrix(),m.value.copy(x.matrix)}function n(x,m){m.color.getRGB(x.fogColor.value,Zh(s)),m.isFog?(x.fogNear.value=m.near,x.fogFar.value=m.far):m.isFogExp2&&(x.fogDensity.value=m.density)}function i(x,m,_,v,y){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(x,m):m.isMeshLambertMaterial?(r(x,m),m.envMap&&(x.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(x,m),f(x,m)):m.isMeshPhongMaterial?(r(x,m),h(x,m),m.envMap&&(x.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(x,m),u(x,m),m.isMeshPhysicalMaterial&&d(x,m,y)):m.isMeshMatcapMaterial?(r(x,m),p(x,m)):m.isMeshDepthMaterial?r(x,m):m.isMeshDistanceMaterial?(r(x,m),g(x,m)):m.isMeshNormalMaterial?r(x,m):m.isLineBasicMaterial?(a(x,m),m.isLineDashedMaterial&&o(x,m)):m.isPointsMaterial?l(x,m,_,v):m.isSpriteMaterial?c(x,m):m.isShadowMaterial?(x.color.value.copy(m.color),x.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(x,m){x.opacity.value=m.opacity,m.color&&x.diffuse.value.copy(m.color),m.emissive&&x.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(x.map.value=m.map,e(m.map,x.mapTransform)),m.alphaMap&&(x.alphaMap.value=m.alphaMap,e(m.alphaMap,x.alphaMapTransform)),m.bumpMap&&(x.bumpMap.value=m.bumpMap,e(m.bumpMap,x.bumpMapTransform),x.bumpScale.value=m.bumpScale,m.side===dn&&(x.bumpScale.value*=-1)),m.normalMap&&(x.normalMap.value=m.normalMap,e(m.normalMap,x.normalMapTransform),x.normalScale.value.copy(m.normalScale),m.side===dn&&x.normalScale.value.negate()),m.displacementMap&&(x.displacementMap.value=m.displacementMap,e(m.displacementMap,x.displacementMapTransform),x.displacementScale.value=m.displacementScale,x.displacementBias.value=m.displacementBias),m.emissiveMap&&(x.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,x.emissiveMapTransform)),m.specularMap&&(x.specularMap.value=m.specularMap,e(m.specularMap,x.specularMapTransform)),m.alphaTest>0&&(x.alphaTest.value=m.alphaTest);let _=t.get(m),v=_.envMap,y=_.envMapRotation;v&&(x.envMap.value=v,x.envMapRotation.value.setFromMatrix4(W_.makeRotationFromEuler(y)).transpose(),v.isCubeTexture&&v.isRenderTargetTexture===!1&&x.envMapRotation.value.premultiply(J0),x.reflectivity.value=m.reflectivity,x.ior.value=m.ior,x.refractionRatio.value=m.refractionRatio),m.lightMap&&(x.lightMap.value=m.lightMap,x.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,x.lightMapTransform)),m.aoMap&&(x.aoMap.value=m.aoMap,x.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,x.aoMapTransform))}function a(x,m){x.diffuse.value.copy(m.color),x.opacity.value=m.opacity,m.map&&(x.map.value=m.map,e(m.map,x.mapTransform))}function o(x,m){x.dashSize.value=m.dashSize,x.totalSize.value=m.dashSize+m.gapSize,x.scale.value=m.scale}function l(x,m,_,v){x.diffuse.value.copy(m.color),x.opacity.value=m.opacity,x.size.value=m.size*_,x.scale.value=v*.5,m.map&&(x.map.value=m.map,e(m.map,x.uvTransform)),m.alphaMap&&(x.alphaMap.value=m.alphaMap,e(m.alphaMap,x.alphaMapTransform)),m.alphaTest>0&&(x.alphaTest.value=m.alphaTest)}function c(x,m){x.diffuse.value.copy(m.color),x.opacity.value=m.opacity,x.rotation.value=m.rotation,m.map&&(x.map.value=m.map,e(m.map,x.mapTransform)),m.alphaMap&&(x.alphaMap.value=m.alphaMap,e(m.alphaMap,x.alphaMapTransform)),m.alphaTest>0&&(x.alphaTest.value=m.alphaTest)}function h(x,m){x.specular.value.copy(m.specular),x.shininess.value=Math.max(m.shininess,1e-4)}function f(x,m){m.gradientMap&&(x.gradientMap.value=m.gradientMap)}function u(x,m){x.metalness.value=m.metalness,m.metalnessMap&&(x.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,x.metalnessMapTransform)),x.roughness.value=m.roughness,m.roughnessMap&&(x.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,x.roughnessMapTransform)),m.envMap&&(x.envMapIntensity.value=m.envMapIntensity)}function d(x,m,_){x.ior.value=m.ior,m.diffuseRoughness>0&&(x.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(x.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,x.diffuseRoughnessMapTransform))),m.sheen>0&&(x.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),x.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(x.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,x.sheenColorMapTransform)),m.sheenRoughnessMap&&(x.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,x.sheenRoughnessMapTransform))),m.clearcoat>0&&(x.clearcoat.value=m.clearcoat,x.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(x.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,x.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(x.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===dn&&x.clearcoatNormalScale.value.negate())),m.dispersion>0&&(x.dispersion.value=m.dispersion),m.retroreflectivity>0&&(x.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(x.iridescence.value=m.iridescence,x.iridescenceIOR.value=m.iridescenceIOR,x.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,x.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(x.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,x.iridescenceMapTransform)),m.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),m.transmission>0&&(x.transmission.value=m.transmission,x.transmissionSamplerMap.value=_.texture,x.transmissionSamplerSize.value.set(_.width,_.height),m.transmissionMap&&(x.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,x.transmissionMapTransform)),x.thickness.value=m.thickness,m.thicknessMap&&(x.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=m.attenuationDistance,x.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(x.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(x.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=m.specularIntensity,x.specularColor.value.copy(m.specularColor),m.specularColorMap&&(x.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,x.specularColorMapTransform)),m.specularIntensityMap&&(x.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,x.specularIntensityMapTransform))}function p(x,m){m.matcap&&(x.matcap.value=m.matcap)}function g(x,m){let _=t.get(m).light;x.referencePosition.value.setFromMatrixPosition(_.matrixWorld),x.nearDistance.value=_.shadow.camera.near,x.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function X_(s,t,e,n){let i={},r={};function a(_,v){let y=v.program;n.uniformBlockBinding(_,y,i[_.id])}function o(_,v){let y=i[_.id];y===void 0&&(p(_),y=l(_),i[_.id]=y,_.addEventListener("dispose",x));let b=v.program;n.updateUBOMapping(_,b);let w=t.render.frame;r[_.id]!==w&&(c(_),r[_.id]=w)}function l(_){let v=s.createBuffer(),y=_.__size,b=_.usage;return s.bindBuffer(s.UNIFORM_BUFFER,v),s.bufferData(s.UNIFORM_BUFFER,y,b),s.bindBuffer(s.UNIFORM_BUFFER,null),v}function c(_){let v=i[_.id],y=_.uniforms,b=_.__cache;s.bindBuffer(s.UNIFORM_BUFFER,v);for(let w=0,M=y.length;w<M;w++){let T=y[w];if(Array.isArray(T))for(let P=0,R=T.length;P<R;P++)h(T[P],w,P,b);else h(T,w,0,b)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(_,v,y,b){if(u(_,v,y,b)===!0){let w=_.__offset,M=_.value;if(Array.isArray(M)){let T=0;for(let P=0;P<M.length;P++){let R=M[P],C=g(R,!0);f(R,_.__data,T),T+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else f(M,_.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,w,_.__data)}}function f(_,v,y){typeof _=="number"||typeof _=="boolean"?v[y]=_:_.isMatrix3?(v[y]=_.elements[0],v[y+1]=_.elements[1],v[y+2]=_.elements[2],v[y+3]=0,v[y+4]=_.elements[3],v[y+5]=_.elements[4],v[y+6]=_.elements[5],v[y+7]=0,v[y+8]=_.elements[6],v[y+9]=_.elements[7],v[y+10]=_.elements[8],v[y+11]=0):ArrayBuffer.isView(_)?v.set(_.subarray(0,v.length-y),y):_.toArray(v,y)}function u(_,v,y,b){let w=_.value,M=v+"_"+y;if(Array.isArray(w)){b[M]===void 0&&(b[M]=[]);let T=b[M],P=!1;for(let R=0;R<w.length;R++)d(w[R],T,R)===!0&&(P=!0);return P}return d(w,b,M)}function d(_,v,y){if(v[y]===void 0)return typeof _=="number"||typeof _=="boolean"?v[y]=_:ArrayBuffer.isView(_)?v[y]=_.slice():v[y]=_.clone(),!0;{let b=v[y];if(typeof _=="number"||typeof _=="boolean"){if(b!==_)return v[y]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(b.equals(_)===!1)return b.copy(_),!0}}return!1}function p(_){let v=_.uniforms,y=0,b=16;for(let M=0,T=v.length;M<T;M++){let P=Array.isArray(v[M])?v[M]:[v[M]];for(let R=0,C=P.length;R<C;R++){let D=P[R],F=Array.isArray(D.value)?D.value:[D.value],I=Array.isArray(v[M])||Array.isArray(D.value),H=y;for(let B=0,V=F.length;B<V;B++){let X=F[B],$=g(X,I),et=y%b,Mt=et%$.boundary,Ht=et+Mt;y+=Mt,Ht!==0&&b-Ht<$.storage&&(y+=b-Ht),B===0&&(H=y),y+=$.storage}let G=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new G((y-H)/Float32Array.BYTES_PER_ELEMENT),D.__offset=H}}let w=y%b;return w>0&&(y+=b-w),_.__size=y,_.__cache={},this}function g(_,v){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=16,y.storage=48):_.isMatrix4?(y.boundary=16,y.storage=64):_.isTexture?zt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(y.boundary=16,y.storage=_.byteLength):zt("WebGLRenderer: Unsupported uniform value type.",_),v===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function x(_){let v=_.target;v.removeEventListener("dispose",x),s.deleteBuffer(i[v.id]),delete i[v.id],delete r[v.id]}function m(){for(let _ in i)s.deleteBuffer(i[_]);i={},r={}}return{bind:a,update:o,dispose:m}}var Y_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),vi=null;function q_(){return vi===null&&(vi=new zi(Y_,16,16,hs,Ke),vi.name="DFG_LUT",vi.minFilter=He,vi.magFilter=He,vi.wrapS=di,vi.wrapT=di,vi.generateMipmaps=!1,vi.needsUpdate=!0),vi}var Kl=class{constructor(t={}){let{canvas:e=f0(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:d=yn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let g=d,x=new Set([pl,dl,ul]),m=new Set([yn,si,pr,Ps,hl,fl]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,w=null,M=[],T=[],P=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=_i,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,C=!1,D=null,F=null,I=null,H=null;this._outputColorSpace=Ue;let G=0,B=0,V=null,X=-1,$=null,et=new ve,Mt=new ve,Ht=null,Q=new ft(0),xt=0,St=e.width,Nt=e.height,_t=1,qt=null,Xe=null,Ft=new ve(0,0,St,Nt),xe=new ve(0,0,St,Nt),Me=!1,ie=new rs,fn=new Fo,Ze=!1,Pn=!1,De=new de,fi=new U,tn=new ve,Gn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Wn=!1;function Vn(){return V===null?_t:1}let k=n;function Xn(A,O){return e.getContext(A,O)}let Pe,Le,pt,Je,Dt,Vt,L,E,Y,it,nt,at,ut,J,j,lt,z,tt,Z,ct,rt,ot,Ct;try{let A={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Pt,!1),e.addEventListener("webglcontextrestored",Kt,!1),e.addEventListener("webglcontextcreationerror",mt,!1),k===null){let O="webgl2";if(k=Xn(O,A),k===null)throw Xn(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Zt()}catch(A){throw e.removeEventListener("webglcontextlost",Pt,!1),e.removeEventListener("webglcontextrestored",Kt,!1),e.removeEventListener("webglcontextcreationerror",mt,!1),Gt("WebGLRenderer: "+A.message),A}function Zt(){Pe=new s1(k),Pe.init(),rt=new k_(k,Pe),Le=new qx(k,Pe,t,rt),pt=new U_(k,Pe),Le.reversedDepthBuffer&&u&&pt.buffers.depth.setReversed(!0),F=k.createFramebuffer(),I=k.createFramebuffer(),H=k.createFramebuffer(),Je=new o1(k),Dt=new w_,Vt=new B_(k,Pe,pt,Dt,Le,rt,Je),L=new i1(R),E=new cm(k),ot=new Xx(k,E),Y=new r1(k,E,Je,ot),it=new c1(k,Y,E,ot,Je),tt=new l1(k,Le,Vt),j=new Kx(Dt),nt=new S_(R,L,Pe,Le,ot,j),at=new V_(R,Dt),ut=new E_,J=new L_(Pe),z=new Vx(R,L,pt,it,p,l),lt=new O_(R,it,Le),Ct=new X_(k,Je,Le,pt),Z=new Yx(k,Pe,Je),ct=new a1(k,Pe,Je),Je.programs=nt.programs,R.capabilities=Le,R.extensions=Pe,R.properties=Dt,R.renderLists=ut,R.shadowMap=lt,R.state=pt,R.info=Je}g!==yn&&(P=new f1(g,e.width,e.height,o,i,r));let st=new pf(R,k);this.xr=st,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let A=Pe.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=Pe.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return _t},this.setPixelRatio=function(A){A!==void 0&&(_t=A,this.setSize(St,Nt,!1))},this.getSize=function(A){return A.set(St,Nt)},this.setSize=function(A,O,K=!0){if(st.isPresenting){zt("WebGLRenderer: Can't change size while VR device is presenting.");return}St=A,Nt=O,e.width=Math.floor(A*_t),e.height=Math.floor(O*_t),K===!0&&(e.style.width=A+"px",e.style.height=O+"px"),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,A,O)},this.getDrawingBufferSize=function(A){return A.set(St*_t,Nt*_t).floor()},this.setDrawingBufferSize=function(A,O,K){St=A,Nt=O,_t=K,e.width=Math.floor(A*K),e.height=Math.floor(O*K),this.setViewport(0,0,A,O)},this.setEffects=function(A){if(g===yn){Gt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let O=0;O<A.length;O++)if(A[O].isOutputPass===!0){zt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(et)},this.getViewport=function(A){return A.copy(Ft)},this.setViewport=function(A,O,K,W){A.isVector4?Ft.set(A.x,A.y,A.z,A.w):Ft.set(A,O,K,W),pt.viewport(et.copy(Ft).multiplyScalar(Vn()).round())},this.getScissor=function(A){return A.copy(xe)},this.setScissor=function(A,O,K,W){A.isVector4?xe.set(A.x,A.y,A.z,A.w):xe.set(A,O,K,W),pt.scissor(Mt.copy(xe).multiplyScalar(Vn()).round())},this.getScissorTest=function(){return Me},this.setScissorTest=function(A){pt.setScissorTest(Me=A)},this.setOpaqueSort=function(A){qt=A},this.setTransparentSort=function(A){Xe=A},this.getClearColor=function(A){return A.copy(z.getClearColor())},this.setClearColor=function(){z.setClearColor(...arguments)},this.getClearAlpha=function(){return z.getClearAlpha()},this.setClearAlpha=function(){z.setClearAlpha(...arguments)},this.clear=function(A=!0,O=!0,K=!0){let W=0;if(A){let q=!1;if(V!==null){let dt=V.texture.format;q=x.has(dt)}if(q){let dt=V.texture.type,bt=m.has(dt),ht=z.getClearColor(),vt=z.getClearAlpha(),Et=ht.r,Xt=ht.g,se=ht.b;bt?(_[0]=Et,_[1]=Xt,_[2]=se,_[3]=vt,k.clearBufferuiv(k.COLOR,0,_)):(v[0]=Et,v[1]=Xt,v[2]=se,v[3]=vt,k.clearBufferiv(k.COLOR,0,v))}else W|=k.COLOR_BUFFER_BIT}O&&(W|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),K&&(W|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),W!==0&&k.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),D=A},this.dispose=function(){e.removeEventListener("webglcontextlost",Pt,!1),e.removeEventListener("webglcontextrestored",Kt,!1),e.removeEventListener("webglcontextcreationerror",mt,!1),z.dispose(),ut.dispose(),J.dispose(),Vt.dispose(),Dt.dispose(),L.dispose(),it.dispose(),Y.dispose(),ot.dispose(),Ct.dispose(),nt.dispose(),st.dispose(),st.removeEventListener("sessionstart",Jf),st.removeEventListener("sessionend",$f),_s.stop()};function Pt(A){A.preventDefault(),qh("WebGLRenderer: Context Lost."),C=!0}function Kt(){qh("WebGLRenderer: Context Restored."),C=!1;let A=Je.autoReset,O=lt.enabled,K=lt.autoUpdate,W=lt.needsUpdate,q=lt.type;Zt(),Je.autoReset=A,lt.enabled=O,lt.autoUpdate=K,lt.needsUpdate=W,lt.type=q}function mt(A){Gt("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function _e(A){let O=A.target;O.removeEventListener("dispose",_e),en(O)}function en(A){Zi(A),Dt.remove(A)}function Zi(A){let O=Dt.get(A).programs;O!==void 0&&(O.forEach(function(K){nt.releaseProgram(K)}),A.isShaderMaterial&&nt.releaseShaderCache(A))}this.renderBufferDirect=function(A,O,K,W,q,dt){O===null&&(O=Gn);let bt=q.isMesh&&q.matrixWorld.determinantAffine()<0,ht=yp(A,O,K,W,q);pt.setMaterial(W,bt);let vt=K.index,Et=1;if(W.wireframe===!0){if(vt=Y.getWireframeAttribute(K),vt===void 0)return;Et=2}let Xt=K.drawRange,se=K.attributes.position,wt=Xt.start*Et,re=(Xt.start+Xt.count)*Et;dt!==null&&(wt=Math.max(wt,dt.start*Et),re=Math.min(re,(dt.start+dt.count)*Et)),vt!==null?(wt=Math.max(wt,0),re=Math.min(re,vt.count)):se!=null&&(wt=Math.max(wt,0),re=Math.min(re,se.count));let Ye=re-wt;if(Ye<0||Ye===1/0)return;ot.setup(q,W,ht,K,vt);let Te,be=Z;if(vt!==null&&(Te=E.get(vt),be=ct,be.setIndex(Te)),q.isMesh)W.wireframe===!0?(pt.setLineWidth(W.wireframeLinewidth*Vn()),be.setMode(k.LINES)):be.setMode(k.TRIANGLES);else if(q.isLine){let pn=W.linewidth;pn===void 0&&(pn=1),pt.setLineWidth(pn*Vn()),q.isLineSegments?be.setMode(k.LINES):q.isLineLoop?be.setMode(k.LINE_LOOP):be.setMode(k.LINE_STRIP)}else q.isPoints?be.setMode(k.POINTS):q.isSprite&&be.setMode(k.TRIANGLES);if(q.isBatchedMesh)if(Pe.get("WEBGL_multi_draw"))be.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let pn=q._multiDrawStarts,Tt=q._multiDrawCounts,En=q._multiDrawCount,me=vt?E.get(vt).bytesPerElement:1,vs=Dt.get(W).currentProgram.getUniforms();for(let mn=0;mn<En;mn++)vs.setValue(k,"_gl_DrawID",mn),be.render(pn[mn]/me,Tt[mn])}else if(q.isInstancedMesh)be.renderInstances(wt,Ye,q.count);else if(K.isInstancedBufferGeometry){let pn=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,Tt=Math.min(K.instanceCount,pn);be.renderInstances(wt,Ye,Tt)}else be.render(wt,Ye)};function Zf(A,O,K,W){D!==null&&A.isNodeMaterial&&D.setObject(W,A),Ze===!0&&j.setState(A,K,!1),A.transparent===!0&&A.side===_n&&A.forceSinglePass===!1?(A.side=dn,A.needsUpdate=!0,Ir(A,O,W),A.side=ii,A.needsUpdate=!0,Ir(A,O,W),A.side=_n):Ir(A,O,W)}this.compile=function(A,O,K=null){K===null&&(K=A),D!==null&&D.renderStart(A,O,K),w=J.get(K),w.init(O),T.push(w),K.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(w.pushLight(q),q.castShadow&&w.pushShadow(q))}),A!==K&&A.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(w.pushLight(q),q.castShadow&&w.pushShadow(q))}),w.setupLights(),D!==null&&D.updateLights(w.state.lightsArray),Pn=this.localClippingEnabled,Ze=j.init(this.clippingPlanes,Pn),Ze===!0&&j.setGlobalState(this.clippingPlanes,O),D!==null&&lt.render(w.state.shadowsArray,K,O);let W=new Set;return A.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let dt=q.material;if(dt)if(Array.isArray(dt))for(let bt=0;bt<dt.length;bt++){let ht=dt[bt];Zf(ht,K,O,q),W.add(ht)}else Zf(dt,K,O,q),W.add(dt)}),w=T.pop(),D!==null&&D.renderEnd(),W},this.compileAsync=function(A,O,K=null){let W=this.compile(A,O,K);return new Promise(q=>{function dt(){if(W.forEach(function(bt){let vt=Dt.get(bt).currentProgram;(vt===void 0||vt.isReady())&&W.delete(bt)}),W.size===0){q(A);return}setTimeout(dt,10)}Pe.get("KHR_parallel_shader_compile")!==null?dt():setTimeout(dt,10)})};let Jc=null;function _p(A){Jc&&Jc(A)}function Jf(){_s.stop()}function $f(){_s.start()}let _s=new k0;_s.setAnimationLoop(_p),typeof self<"u"&&_s.setContext(self),this.setAnimationLoop=function(A){Jc=A,st.setAnimationLoop(A),A===null?_s.stop():_s.start()},st.addEventListener("sessionstart",Jf),st.addEventListener("sessionend",$f),this.render=function(A,O){if(O!==void 0&&O.isCamera!==!0){Gt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;D!==null&&D.renderStart(A,O);let K=st.enabled===!0&&st.isPresenting===!0,W=P!==null&&(V===null||K)&&P.begin(R,V);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),st.enabled===!0&&st.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(st.cameraAutoUpdate===!0&&st.updateCamera(O),O=st.getCamera()),A.isScene===!0&&A.onBeforeRender(R,A,O,V),w=J.get(A,T.length),w.init(O),w.state.textureUnits=Vt.getTextureUnits(),T.push(w),De.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?fn.setFromArrayCamera(O):ie.setFromProjectionMatrix(De,qn,O.reversedDepth),Pn=this.localClippingEnabled,Ze=j.init(this.clippingPlanes,Pn),b=ut.get(A,M.length),b.init(),M.push(b),this.info.render.frame++,st.enabled===!0&&st.isPresenting===!0){let bt=R.xr.getDepthSensingMesh();bt!==null&&$c(bt,O,-1/0,R.sortObjects)}$c(A,O,0,R.sortObjects),b.finish(),D!==null&&D.updateLights(w.state.lightsArray),R.sortObjects===!0&&b.sort(qt,Xe),Wn=st.enabled===!1||st.isPresenting===!1||st.hasDepthSensing()===!1,Wn&&z.addToRenderList(b,A),this.info.autoReset===!0&&this.info.reset(),Ze===!0&&j.beginShadows();let q=w.state.shadowsArray;if(lt.render(q,A,O),Ze===!0&&j.endShadows(),(W&&P.hasRenderPass())===!1){let bt=b.opaque,ht=b.transmissive;if(w.setupLights(),O.isArrayCamera){let vt=O.cameras;if(ht.length>0)for(let Et=0,Xt=vt.length;Et<Xt;Et++){let se=vt[Et];Qf(bt,ht,A,se)}Wn&&z.render(A);for(let Et=0,Xt=vt.length;Et<Xt;Et++){let se=vt[Et];jf(b,A,se,se.viewport)}}else ht.length>0&&Qf(bt,ht,A,O),Wn&&z.render(A),jf(b,A,O)}V!==null&&B===0&&(Vt.updateMultisampleRenderTarget(V),Vt.updateRenderTargetMipmap(V)),W&&P.end(R),A.isScene===!0&&A.onAfterRender(R,A,O),ot.resetDefaultState(),X=-1,$=null,T.pop(),T.length>0?(w=T[T.length-1],Vt.setTextureUnits(w.state.textureUnits),Ze===!0&&j.setGlobalState(R.clippingPlanes,w.state.camera)):w=null,M.pop(),M.length>0?b=M[M.length-1]:b=null,D!==null&&D.renderEnd()};function $c(A,O,K,W){if(A.visible===!1)return;if(A.layers.test(O.layers)){if(A.isGroup)K=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(O);else if(A.isLight)w.pushLight(A),A.castShadow&&w.pushShadow(A);else if(A.isSprite){let bt=O.isArrayCamera?fn:ie;if(!A.frustumCulled||A.intersectsFrustum(bt)){W&&tn.setFromMatrixPosition(A.matrixWorld).applyMatrix4(De);let ht=it.update(A),vt=A.material;vt.visible&&b.push(A,ht,vt,K,tn.z,null,O)}}else if(A.isMesh||A.isLine||A.isPoints){let bt=O.isArrayCamera?fn:ie;if(!A.frustumCulled||A.intersectsFrustum(bt)){let ht=it.update(A),vt=A.material;if(W&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),tn.copy(A.boundingSphere.center)):(ht.boundingSphere===null&&ht.computeBoundingSphere(),tn.copy(ht.boundingSphere.center)),tn.applyMatrix4(A.matrixWorld).applyMatrix4(De)),Array.isArray(vt)){let Et=ht.groups;for(let Xt=0,se=Et.length;Xt<se;Xt++){let wt=Et[Xt],re=vt[wt.materialIndex];re&&re.visible&&b.push(A,ht,re,K,tn.z,wt,O)}}else vt.visible&&b.push(A,ht,vt,K,tn.z,null,O)}}}let dt=A.children;for(let bt=0,ht=dt.length;bt<ht;bt++)$c(dt[bt],O,K,W)}function jf(A,O,K,W){let{opaque:q,transmissive:dt,transparent:bt}=A;w.setupLightsView(K),Ze===!0&&j.setGlobalState(R.clippingPlanes,K),W&&pt.viewport(et.copy(W)),q.length>0&&qa(q,O,K),dt.length>0&&qa(dt,O,K),bt.length>0&&qa(bt,O,K),pt.buffers.depth.setTest(!0),pt.buffers.depth.setMask(!0),pt.buffers.color.setMask(!0),pt.setPolygonOffset(!1)}function Qf(A,O,K,W){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[W.id]===void 0){let wt=Pe.has("EXT_color_buffer_half_float")||Pe.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[W.id]=new ke(1,1,{generateMipmaps:!0,type:wt?Ke:yn,minFilter:vn,samples:Math.max(4,Le.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:te.workingColorSpace})}let dt=w.state.transmissionRenderTarget[W.id],bt=W.viewport||et;dt.setSize(bt.z*R.transmissionResolutionScale,bt.w*R.transmissionResolutionScale);let ht=R.getRenderTarget(),vt=R.getActiveCubeFace(),Et=R.getActiveMipmapLevel();R.setRenderTarget(dt),R.getClearColor(Q),xt=R.getClearAlpha(),xt<1&&R.setClearColor(16777215,.5),R.clear(),Wn&&z.render(K);let Xt=R.toneMapping;R.toneMapping=_i;let se=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),w.setupLightsView(W),Ze===!0&&j.setGlobalState(R.clippingPlanes,W),qa(A,K,W),Vt.updateMultisampleRenderTarget(dt),Vt.updateRenderTargetMipmap(dt),Pe.has("WEBGL_multisampled_render_to_texture")===!1){let wt=!1;for(let re=0,Ye=O.length;re<Ye;re++){let Te=O[re],{object:be,geometry:pn,material:Tt,group:En}=Te;if(Tt.side===_n&&be.layers.test(W.layers)){let me=Tt.side;Tt.side=dn,Tt.needsUpdate=!0,tu(be,K,W,pn,Tt,En),Tt.side=me,Tt.needsUpdate=!0,wt=!0}}wt===!0&&(Vt.updateMultisampleRenderTarget(dt),Vt.updateRenderTargetMipmap(dt))}R.setRenderTarget(ht,vt,Et),R.setClearColor(Q,xt),se!==void 0&&(W.viewport=se),R.toneMapping=Xt}function qa(A,O,K){let W=O.isScene===!0?O.overrideMaterial:null;for(let q=0,dt=A.length;q<dt;q++){let bt=A[q],{object:ht,geometry:vt,group:Et}=bt,Xt=bt.material;Xt.allowOverride===!0&&W!==null&&(Xt=W),ht.layers.test(K.layers)&&tu(ht,O,K,vt,Xt,Et)}}function tu(A,O,K,W,q,dt){D!==null&&q.isNodeMaterial&&D.setObject(A,q),A.onBeforeRender(R,O,K,W,q,dt),A.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),q.onBeforeRender(R,O,K,W,A,dt),q.transparent===!0&&q.side===_n&&q.forceSinglePass===!1?(q.side=dn,q.needsUpdate=!0,R.renderBufferDirect(K,O,W,q,A,dt),q.side=ii,q.needsUpdate=!0,R.renderBufferDirect(K,O,W,q,A,dt),q.side=_n):R.renderBufferDirect(K,O,W,q,A,dt),A.onAfterRender(R,O,K,W,q,dt)}function eu(A){let O=0;for(let K of A)K.texture!==null&&O++;return O}function Ir(A,O,K){O.isScene!==!0&&(O=Gn);let W=Dt.get(A),q=w.state.lights,dt=w.state.shadowsArray,bt=q.state.version,ht=nt.getParameters(A,q.state,dt,O,K,w.state.lightProbeGridArray),vt=nt.getProgramCacheKey(ht),Et=W.programs;W.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?O.environment:null,W.fog=O.fog;let Xt=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;W.envMap=L.get(A.envMap||W.environment,Xt),W.envMapRotation=W.environment!==null&&A.envMap===null?O.environmentRotation:A.envMapRotation,Et===void 0&&(A.addEventListener("dispose",_e),Et=new Map,W.programs=Et,W.programVariants=new Map);let se=Et.get(vt);if(se!==void 0){if(W.currentProgram===se&&W.lightsStateVersion===bt)return iu(A,ht),se}else ht.uniforms=nt.getUniforms(A),D!==null&&A.isNodeMaterial&&D.build(A,K,ht),A.onBeforeCompile(ht,R),se=nt.acquireProgram(ht,vt),Et.set(vt,se),W.uniforms=ht.uniforms;let wt=W.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(wt.clippingPlanes=j.uniform),iu(A,ht),W.needsLights=bp(A),W.lightsStateVersion=bt,W.needsLights&&(wt.ambientLightColor.value=q.state.ambient,wt.lightProbe.value=q.state.probe,wt.sunLights.value=q.state.sun,wt.sunLightShadows.value=q.state.sunShadow,wt.directionalLights.value=q.state.directional,wt.directionalLightShadows.value=q.state.directionalShadow,wt.spotLights.value=q.state.spot,wt.spotLightShadows.value=q.state.spotShadow,wt.rectAreaLights.value=q.state.rectArea,wt.ltc_1.value=q.state.rectAreaLTC1,wt.ltc_2.value=q.state.rectAreaLTC2,wt.pointLights.value=q.state.point,wt.pointLightShadows.value=q.state.pointShadow,wt.hemisphereLights.value=q.state.hemi,wt.sunShadowMatrix.value=q.state.sunShadowMatrix,wt.sunShadowCascade.value=q.state.sunShadowCascade,wt.directionalShadowMatrix.value=q.state.directionalShadowMatrix,wt.spotLightMatrix.value=q.state.spotLightMatrix,wt.spotLightMap.value=q.state.spotLightMap,wt.pointShadowMatrix.value=q.state.pointShadowMatrix),W.numLightProbeGrids=eu(w.state.lightProbeGridArray),W.currentProgram=se,W.uniformsList=null,se}function vp(A,O,K,W,q){let dt=Dt.get(A),bt=dt.currentProgram.id+","+W+","+q,ht=dt.programVariants.get(bt);return ht===void 0?(ht=Ir(A,O,K),dt.programVariants.set(bt,ht)):(dt.currentProgram=ht,dt.uniformsList=null,dt.outputColorSpace=W,dt.toneMapping=q),ht}function nu(A){if(A.uniformsList===null){let O=A.currentProgram.getUniforms();A.uniformsList=gr.seqWithValue(O.seq,A.uniforms)}return A.uniformsList}function iu(A,O){let K=Dt.get(A);K.outputColorSpace=O.outputColorSpace,K.batching=O.batching,K.batchingColor=O.batchingColor,K.instancing=O.instancing,K.instancingColor=O.instancingColor,K.instancingMorph=O.instancingMorph,K.skinning=O.skinning,K.morphTargets=O.morphTargets,K.morphNormals=O.morphNormals,K.morphColors=O.morphColors,K.morphTargetsCount=O.morphTargetsCount,K.numClippingPlanes=O.numClippingPlanes,K.numIntersection=O.numClipIntersection,K.vertexAlphas=O.vertexAlphas,K.vertexTangents=O.vertexTangents,K.toneMapping=O.toneMapping}function yp(A,O,K,W,q){O.isScene!==!0&&(O=Gn),Vt.resetTextureUnits();let dt=O.fog,bt=W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial?O.environment:null,ht=V===null?R.outputColorSpace:V.isXRRenderTarget===!0?V.texture.colorSpace:te.workingColorSpace,vt=W.isMeshStandardMaterial||W.isMeshLambertMaterial&&!W.envMap||W.isMeshPhongMaterial&&!W.envMap,Et=L.get(W.envMap||bt,vt),Xt=W.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,se=!!K.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),wt=!!K.morphAttributes.position,re=!!K.morphAttributes.normal,Ye=!!K.morphAttributes.color,Te=_i;W.toneMapped&&(V===null||V.isXRRenderTarget===!0)&&(Te=R.toneMapping);let be=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,pn=be!==void 0?be.length:0,Tt=Dt.get(W),En=w.state.lights;if(Ze===!0&&(Pn===!0||A!==$)){let ze=A===$&&W.id===X;j.setState(W,A,ze)}let me=!1,vs=!1;W.version===Tt.__version?Tt.needsLights&&Tt.lightsStateVersion!==En.state.version||q.isBatchedMesh&&Tt.batching===!1||!q.isBatchedMesh&&Tt.batching===!0||q.isBatchedMesh&&Tt.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Tt.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Tt.instancing===!1||!q.isInstancedMesh&&Tt.instancing===!0||q.isSkinnedMesh&&Tt.skinning===!1||!q.isSkinnedMesh&&Tt.skinning===!0||q.isInstancedMesh&&Tt.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Tt.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Tt.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Tt.instancingMorph===!1&&q.morphTexture!==null||Tt.envMap!==Et||W.fog===!0&&Tt.fog!==dt||Tt.numClippingPlanes!==void 0&&(Tt.numClippingPlanes!==j.numPlanes||Tt.numIntersection!==j.numIntersection)||Tt.vertexAlphas!==Xt||Tt.vertexTangents!==se||Tt.morphTargets!==wt||Tt.morphNormals!==re||Tt.morphColors!==Ye||Tt.morphTargetsCount!==pn||Tt.numLightProbeGrids!==eu(w.state.lightProbeGridArray)?me=!0:(Tt.outputColorSpace!==ht||Tt.toneMapping!==Te)&&(vs=!0):(me=!0,Tt.__version=W.version);let mn=Tt.currentProgram;(me===!0||vs===!0)&&(mn=vs===!0?vp(W,O,q,ht,Te):Ir(W,O,q),D&&W.isNodeMaterial&&D.onUpdateProgram(W,mn,Tt));let Ka=!1,Ji=!1,ys=!1,ue=mn.getUniforms(),un=Tt.uniforms;if(pt.useProgram(mn.program)&&(Ka=!0,Ji=!0,ys=!0),W.id!==X&&(X=W.id,Ji=!0),Ka||$!==A){pt.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),ue.setValue(k,"projectionMatrix",A.projectionMatrix),ue.setValue(k,"viewMatrix",A.matrixWorldInverse);let nn=ue.map.cameraPosition;nn!==void 0&&nn.setValue(k,fi.setFromMatrixPosition(A.matrixWorld)),Le.logarithmicDepthBuffer&&ue.setValue(k,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&ue.setValue(k,"isOrthographic",A.isOrthographicCamera===!0),$!==A&&($=A,Ji=!0,ys=!0)}if(Tt.needsLights&&(En.state.sunShadowMap.length>0&&ue.setValue(k,"sunShadowMap",En.state.sunShadowMap,Vt),En.state.directionalShadowMap.length>0&&ue.setValue(k,"directionalShadowMap",En.state.directionalShadowMap,Vt),En.state.spotShadowMap.length>0&&ue.setValue(k,"spotShadowMap",En.state.spotShadowMap,Vt),En.state.pointShadowMap.length>0&&ue.setValue(k,"pointShadowMap",En.state.pointShadowMap,Vt)),q.isSkinnedMesh){ue.setOptional(k,q,"bindMatrix"),ue.setOptional(k,q,"bindMatrixInverse");let ze=q.skeleton;ze&&(ze.boneTexture===null&&ze.computeBoneTexture(),ue.setValue(k,"boneTexture",ze.boneTexture,Vt))}q.isBatchedMesh&&(ue.setOptional(k,q,"batchingTexture"),ue.setValue(k,"batchingTexture",q._matricesTexture,Vt),ue.setOptional(k,q,"batchingIdTexture"),ue.setValue(k,"batchingIdTexture",q._indirectTexture,Vt),ue.setOptional(k,q,"batchingColorTexture"),q._colorsTexture!==null&&ue.setValue(k,"batchingColorTexture",q._colorsTexture,Vt));let jn=K.morphAttributes;if((jn.position!==void 0||jn.normal!==void 0||jn.color!==void 0)&&tt.update(q,K,mn),(Ji||Tt.receiveShadow!==q.receiveShadow)&&(Tt.receiveShadow=q.receiveShadow,ue.setValue(k,"receiveShadow",q.receiveShadow)),(W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial)&&W.envMap===null&&O.environment!==null&&(un.envMapIntensity.value=O.environmentIntensity),un.dfgLUT!==void 0&&(un.dfgLUT.value=q_()),Ji){if(ue.setValue(k,"toneMappingExposure",R.toneMappingExposure),Tt.needsLights&&Mp(un,ys),dt&&W.fog===!0&&at.refreshFogUniforms(un,dt),at.refreshMaterialUniforms(un,W,_t,Nt,w.state.transmissionRenderTarget[A.id]),Tt.needsLights&&Tt.numLightProbeGrids>0){let ze=y,nn=0;for(let Ti of w.state.lightProbeGridArray)Ti.texture!==null&&(ze.textures[nn]=Ti.texture,ze.min[nn]=Ti.boundingBox.min,ze.max[nn]=Ti.boundingBox.max,ze.resolution[nn]=Ti.resolution,nn++);for(let Ti in ze)ze[Ti].length=nn;un.probesSH.value=ze.textures,un.probesMin.value=ze.min,un.probesMax.value=ze.max,un.probesResolution.value=ze.resolution}gr.upload(k,nu(Tt),un,Vt)}if(W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(gr.upload(k,nu(Tt),un,Vt),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&ue.setValue(k,"center",q.center),ue.setValue(k,"modelViewMatrix",q.modelViewMatrix),ue.setValue(k,"normalMatrix",q.normalMatrix),ue.setValue(k,"modelMatrix",q.matrixWorld),W.uniformsGroups!==void 0){let ze=W.uniformsGroups;for(let nn=0,Ti=ze.length;nn<Ti;nn++){let ru=ze[nn];Ct.update(ru,mn),Ct.bind(ru,mn)}}return mn}function Mp(A,O){A.ambientLightColor.needsUpdate=O,A.lightProbe.needsUpdate=O,A.sunLights.needsUpdate=O,A.sunLightShadows.needsUpdate=O,A.directionalLights.needsUpdate=O,A.directionalLightShadows.needsUpdate=O,A.pointLights.needsUpdate=O,A.pointLightShadows.needsUpdate=O,A.spotLights.needsUpdate=O,A.spotLightShadows.needsUpdate=O,A.rectAreaLights.needsUpdate=O,A.hemisphereLights.needsUpdate=O}function bp(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return G},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return V},this.setRenderTargetTextures=function(A,O,K){let W=Dt.get(A);W.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),Dt.get(A.texture).__webglTexture=O,Dt.get(A.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:K,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,O){let K=Dt.get(A);K.__webglFramebuffer=O,K.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(A,O=0,K=0){V=A,G=O,B=K;let W=null,q=!1,dt=!1;if(A){let ht=Dt.get(A);if(ht.__useDefaultFramebuffer!==void 0){pt.bindFramebuffer(k.FRAMEBUFFER,ht.__webglFramebuffer),et.copy(A.viewport),Mt.copy(A.scissor),Ht=A.scissorTest,pt.viewport(et),pt.scissor(Mt),pt.setScissorTest(Ht),X=-1;return}else if(ht.__webglFramebuffer===void 0)Vt.setupRenderTarget(A);else if(ht.__hasExternalTextures)Vt.rebindTextures(A,Dt.get(A.texture).__webglTexture,Dt.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let Xt=A.depthTexture;if(ht.__boundDepthTexture!==Xt){if(Xt!==null&&Dt.has(Xt)&&(A.width!==Xt.image.width||A.height!==Xt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Vt.setupDepthRenderbuffer(A)}}let vt=A.texture;(vt.isData3DTexture||vt.isDataArrayTexture||vt.isCompressedArrayTexture)&&(dt=!0);let Et=Dt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Et[O])?W=Et[O][K]:W=Et[O],q=!0):A.samples>0&&Vt.useMultisampledRTT(A)===!1?W=Dt.get(A).__webglMultisampledFramebuffer:Array.isArray(Et)?W=Et[K]:W=Et,et.copy(A.viewport),Mt.copy(A.scissor),Ht=A.scissorTest}else et.copy(Ft).multiplyScalar(_t).floor(),Mt.copy(xe).multiplyScalar(_t).floor(),Ht=Me;if(K!==0&&(W=F),pt.bindFramebuffer(k.FRAMEBUFFER,W)&&pt.drawBuffers(A,W),pt.viewport(et),pt.scissor(Mt),pt.setScissorTest(Ht),q){let ht=Dt.get(A.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+O,ht.__webglTexture,K)}else if(dt){let ht=O;for(let vt=0;vt<A.textures.length;vt++){let Et=Dt.get(A.textures[vt]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+vt,Et.__webglTexture,K,ht)}}else if(A!==null&&K!==0){let ht=Dt.get(A.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,ht.__webglTexture,K)}X=-1};function su(A){let O=Dt.get(A);return(O.__readFormat!==A.format||O.__readType!==A.type)&&(O.__readFormat=A.format,O.__readType=A.type,O.__formatReadable=Le.textureFormatReadable(A.format),O.__typeReadable=Le.textureTypeReadable(A.type)),O}this.readRenderTargetPixels=function(A,O,K,W,q,dt,bt,ht=0){if(!(A&&A.isWebGLRenderTarget)){Gt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let vt=Dt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&bt!==void 0&&(vt=vt[bt],Array.isArray(vt)&&(vt=vt[0])),vt){pt.bindFramebuffer(k.FRAMEBUFFER,vt);try{let Et=A.textures[ht],Xt=Et.format,se=Et.type;A.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+ht);let wt=su(Et);if(wt.__formatReadable===!1){Gt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(wt.__typeReadable===!1){Gt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=A.width-W&&K>=0&&K<=A.height-q&&k.readPixels(O,K,W,q,rt.convert(Xt),rt.convert(se),dt)}finally{let Et=V!==null?Dt.get(V).__webglFramebuffer:null;pt.bindFramebuffer(k.FRAMEBUFFER,Et)}}},this.readRenderTargetPixelsAsync=async function(A,O,K,W,q,dt,bt,ht=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let vt=Dt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&bt!==void 0&&(vt=vt[bt],Array.isArray(vt)&&(vt=vt[0])),vt)if(O>=0&&O<=A.width-W&&K>=0&&K<=A.height-q){pt.bindFramebuffer(k.FRAMEBUFFER,vt);let Et=A.textures[ht],Xt=Et.format,se=Et.type;A.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+ht);let wt=su(Et);if(wt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(wt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let re=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,re),k.bufferData(k.PIXEL_PACK_BUFFER,dt.byteLength,k.STREAM_READ),k.readPixels(O,K,W,q,rt.convert(Xt),rt.convert(se),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null);let Ye=V!==null?Dt.get(V).__webglFramebuffer:null;pt.bindFramebuffer(k.FRAMEBUFFER,Ye);let Te=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await d0(k,Te,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,re),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,dt),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer(re),k.deleteSync(Te),dt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,O=null,K=0){let W=Math.pow(2,-K),q=Math.floor(A.image.width*W),dt=Math.floor(A.image.height*W),bt=O!==null?O.x:0,ht=O!==null?O.y:0;Vt.setTexture2D(A,0),k.copyTexSubImage2D(k.TEXTURE_2D,K,0,0,bt,ht,q,dt),pt.unbindTexture()},this.copyTextureToTexture=function(A,O,K=null,W=null,q=0,dt=0){let bt,ht,vt,Et,Xt,se,wt,re,Ye,Te=A.isCompressedTexture?A.mipmaps[dt]:A.image;if(K!==null)bt=K.max.x-K.min.x,ht=K.max.y-K.min.y,vt=K.isBox3?K.max.z-K.min.z:1,Et=K.min.x,Xt=K.min.y,se=K.isBox3?K.min.z:0;else{let ue=Math.pow(2,-q);bt=Math.floor(Te.width*ue),ht=Math.floor(Te.height*ue),A.isDataArrayTexture?vt=Te.depth:A.isData3DTexture?vt=Math.floor(Te.depth*ue):vt=1,Et=0,Xt=0,se=0}W!==null?(wt=W.x,re=W.y,Ye=W.z):(wt=0,re=0,Ye=0);let be=rt.convert(O.format),pn=rt.convert(O.type),Tt;O.isData3DTexture?(Vt.setTexture3D(O,0),Tt=k.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Vt.setTexture2DArray(O,0),Tt=k.TEXTURE_2D_ARRAY):(Vt.setTexture2D(O,0),Tt=k.TEXTURE_2D),pt.activeTexture(k.TEXTURE0),pt.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,O.flipY),pt.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),pt.pixelStorei(k.UNPACK_ALIGNMENT,O.unpackAlignment);let En=pt.getParameter(k.UNPACK_ROW_LENGTH),me=pt.getParameter(k.UNPACK_IMAGE_HEIGHT),vs=pt.getParameter(k.UNPACK_SKIP_PIXELS),mn=pt.getParameter(k.UNPACK_SKIP_ROWS),Ka=pt.getParameter(k.UNPACK_SKIP_IMAGES);pt.pixelStorei(k.UNPACK_ROW_LENGTH,Te.width),pt.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Te.height),pt.pixelStorei(k.UNPACK_SKIP_PIXELS,Et),pt.pixelStorei(k.UNPACK_SKIP_ROWS,Xt),pt.pixelStorei(k.UNPACK_SKIP_IMAGES,se);let Ji=A.isDataArrayTexture||A.isData3DTexture,ys=O.isDataArrayTexture||O.isData3DTexture;if(A.isDepthTexture){let ue=Dt.get(A),un=Dt.get(O),jn=Dt.get(ue.__renderTarget),ze=Dt.get(un.__renderTarget);pt.bindFramebuffer(k.READ_FRAMEBUFFER,jn.__webglFramebuffer),pt.bindFramebuffer(k.DRAW_FRAMEBUFFER,ze.__webglFramebuffer);for(let nn=0;nn<vt;nn++)Ji&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Dt.get(A).__webglTexture,q,se+nn),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Dt.get(O).__webglTexture,dt,Ye+nn)),k.blitFramebuffer(Et,Xt,Et+bt,Xt+ht,wt,re,wt+bt,re+ht,k.DEPTH_BUFFER_BIT,k.NEAREST);pt.bindFramebuffer(k.READ_FRAMEBUFFER,null),pt.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(q!==0||A.isRenderTargetTexture||Dt.has(A)){let ue=Dt.get(A),un=Dt.get(O);pt.bindFramebuffer(k.READ_FRAMEBUFFER,I),pt.bindFramebuffer(k.DRAW_FRAMEBUFFER,H);for(let jn=0;jn<vt;jn++)Ji?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,ue.__webglTexture,q,se+jn):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,ue.__webglTexture,q),ys?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,un.__webglTexture,dt,Ye+jn):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,un.__webglTexture,dt),q!==0?k.blitFramebuffer(Et,Xt,Et+bt,Xt+ht,wt,re,wt+bt,re+ht,k.COLOR_BUFFER_BIT,k.NEAREST):ys?k.copyTexSubImage3D(Tt,dt,wt,re,Ye+jn,Et,Xt,bt,ht):k.copyTexSubImage2D(Tt,dt,wt,re,Et,Xt,bt,ht);pt.bindFramebuffer(k.READ_FRAMEBUFFER,null),pt.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else ys?A.isDataTexture||A.isData3DTexture?k.texSubImage3D(Tt,dt,wt,re,Ye,bt,ht,vt,be,pn,Te.data):O.isCompressedArrayTexture?k.compressedTexSubImage3D(Tt,dt,wt,re,Ye,bt,ht,vt,be,Te.data):k.texSubImage3D(Tt,dt,wt,re,Ye,bt,ht,vt,be,pn,Te):A.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,dt,wt,re,bt,ht,be,pn,Te.data):A.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,dt,wt,re,Te.width,Te.height,be,Te.data):k.texSubImage2D(k.TEXTURE_2D,dt,wt,re,bt,ht,be,pn,Te);pt.pixelStorei(k.UNPACK_ROW_LENGTH,En),pt.pixelStorei(k.UNPACK_IMAGE_HEIGHT,me),pt.pixelStorei(k.UNPACK_SKIP_PIXELS,vs),pt.pixelStorei(k.UNPACK_SKIP_ROWS,mn),pt.pixelStorei(k.UNPACK_SKIP_IMAGES,Ka),dt===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&k.generateMipmap(Tt),pt.unbindTexture()},this.initRenderTarget=function(A){Dt.get(A).__webglFramebuffer===void 0&&Vt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Vt.setTextureCube(A,0):A.isData3DTexture?Vt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Vt.setTexture2DArray(A,0):Vt.setTexture2D(A,0),pt.unbindTexture()},this.resetState=function(){G=0,B=0,V=null,pt.reset(),ot.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return qn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=te._getDrawingBufferColorSpace(t),e.unpackColorSpace=te._getUnpackColorSpace()}};function K_(s){let t=s>>>0;return function(){t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var $t=class s{constructor(t=1){this.f=K_(t|0)}next(){return this.f()}range(t,e){return t+(e-t)*this.f()}int(t,e){return t+Math.floor((e-t+1)*this.f())}chance(t){return this.f()<t}pick(t){return t[Math.floor(this.f()*t.length)]}sign(){return this.f()<.5?-1:1}weighted(t){let e=0;for(let[,i]of t)e+=i;let n=this.f()*e;for(let[i,r]of t)if(n-=r,n<=0)return i;return t[t.length-1][0]}fork(t){return new s(j0(Math.floor(this.f()*1e9),t|0))}};function j0(s,t=0,e=0){let n=Math.imul(s|0,668265261)^Math.imul(t|0,374761393)^Math.imul(e|0,2654435761);return n=Math.imul(n^n>>>15,2246822507),n=Math.imul(n^n>>>13,3266489909),(n^n>>>16)>>>0}function bn(s,t=0,e=0){return j0(s,t,e)/4294967296}function $0(s){return s*s*(3-2*s)}function mf(s,t,e=0){let n=Math.floor(s),i=Math.floor(t),r=s-n,a=t-i,o=bn(n,i,e),l=bn(n+1,i,e),c=bn(n,i+1,e),h=bn(n+1,i+1,e),f=$0(r),u=$0(a);return o+(l-o)*f+(c-o)*u+(o-l-c+h)*f*u}var Qt=(s,t,e)=>s<t?t:s>e?e:s,ln=(s,t,e)=>s+(t-s)*e,Ns=(s,t,e)=>{let n=Qt((e-s)/(t-s),0,1);return n*n*(3-2*n)};var N=512,Fe=256,S={},ai=[],yr=[];function yt(s,t,e){S[s]=yr.length,ai.push({name:s,...t}),yr.push({name:s,draw:e})}var xf=class{constructor(){this.cA=vr(N),this.a=this.cA.getContext("2d",{willReadFrequently:!0}),this.cG=vr(N),this.g=this.cG.getContext("2d",{willReadFrequently:!0}),this.cE=vr(N),this.e=this.cE.getContext("2d",{willReadFrequently:!0}),this.cH=vr(N),this.h=this.cH.getContext("2d",{willReadFrequently:!0}),this.cEs=vr(Fe),this.es=this.cEs.getContext("2d",{willReadFrequently:!0}),this.cHs=vr(Fe),this.hs=this.cHs.getContext("2d",{willReadFrequently:!0})}reset(t){this.rng=new $t(t);for(let e of[this.a,this.g,this.e,this.h])e.setTransform(1,0,0,1,0,0),e.globalAlpha=1,e.globalCompositeOperation="source-over";this.a.fillStyle="#808080",this.a.fillRect(0,0,N,N),this.g.fillStyle="#000",this.g.fillRect(0,0,N,N),this.e.fillStyle="#000",this.e.fillRect(0,0,N,N),this.h.fillStyle="#fff",this.h.fillRect(0,0,N,N)}rect(t,e,n,i,r,a=null){this.a.fillStyle=r,this.a.fillRect(t,e,n,i),a!==null&&(this.g.fillStyle=gf(a),this.g.fillRect(t,e,n,i))}gloss(t,e,n,i,r){this.g.fillStyle=gf(r),this.g.fillRect(t,e,n,i)}light(t,e,n,i,r,a){this.e.fillStyle=r,this.e.fillRect(t,e,n,i),this.h.fillStyle=gf(Math.max(1,Math.min(254,Math.round(a*255)))),this.h.fillRect(t,e,n,i)}noise(t=18,e=.5,n=2){let i=this.rng,r=this.a;for(let a=0;a<N*N/(n*n*3);a++){let o=Math.floor(i.next()*t*2-t);r.fillStyle=o>0?`rgba(255,255,255,${o/t*e*.25})`:`rgba(0,0,0,${-o/t*e*.3})`,r.fillRect(Math.floor(i.next()*N),Math.floor(i.next()*N),n,n)}}streaks(t=40,e=.08,n="0,0,0"){let i=this.rng,r=this.a;for(let a=0;a<t;a++){let o=i.next()*N,l=i.next()*N,c=2+i.next()*10,h=30+i.next()*160,f=r.createLinearGradient(0,l,0,l+h);f.addColorStop(0,`rgba(${n},${e})`),f.addColorStop(1,`rgba(${n},0)`),r.fillStyle=f,r.fillRect(o,l,c,h)}}toLayers(t,e,n,i=!1){let r=this.a.getImageData(0,0,N,N).data,a=this.g.getImageData(0,0,N,N).data,o=n*N*N*4;for(let f=0;f<N;f++){let u=f*N*4,d=o+(N-1-f)*N*4;for(let p=0;p<N*4;p+=4)t[d+p]=r[u+p],t[d+p+1]=r[u+p+1],t[d+p+2]=r[u+p+2],t[d+p+3]=a[u+p]}this.es.imageSmoothingEnabled=!0,this.es.clearRect(0,0,Fe,Fe),this.es.drawImage(this.cE,0,0,Fe,Fe),this.hs.imageSmoothingEnabled=!1,this.hs.drawImage(this.cH,0,0,Fe,Fe);let l=this.es.getImageData(0,0,Fe,Fe).data,c=this.hs.getImageData(0,0,Fe,Fe).data,h=n*Fe*Fe*4;for(let f=0;f<Fe;f++){let u=f*Fe*4,d=h+(Fe-1-f)*Fe*4;for(let p=0;p<Fe*4;p+=4){let g=1;if(i){let x=(f*2*N+(p>>2)*2)*4,m=(r[x]*.3+r[x+1]*.55+r[x+2]*.15)/255;g=.82*(.3+.7*Math.min(1,m/.75))}e[d+p]=l[u+p]*g,e[d+p+1]=l[u+p+1]*g,e[d+p+2]=l[u+p+2]*g,e[d+p+3]=c[u+p]}}}};function vr(s){let t=document.createElement("canvas");return t.width=t.height=s,t}var gf=s=>`rgb(${s|0},${s|0},${s|0})`,Z_=(s,t,e)=>`rgb(${s|0},${t|0},${e|0})`;function Cn(s,t){let e=parseInt(s.slice(1),16),n=Math.min(255,(e>>16&255)*t),i=Math.min(255,(e>>8&255)*t),r=Math.min(255,(e&255)*t);return Z_(n,i,r)}var $l=["#ffd9a0","#ffcf8a","#ffe2b8","#ffc77a","#fff0d0"],Q0=["#e8f4ff","#f4fbff","#d8ecff","#fffaf0"],J_=["#9fc4ff","#b8a8ff"];function _f(s,t){return t==="office"?s.chance(.85)?s.pick(Q0):s.pick($l):t==="home"?s.chance(.1)?s.pick(J_):s.chance(.7)?s.pick($l):s.pick(Q0):t==="shop"?s.pick(["#fff6e8","#ffffff","#ffe8c8"]):s.pick($l)}function Mr(s,t,e,n,i,r={}){let a=s.rng;s.wins&&s.wins.push([t,e,n,i,r.kind??"home"]);let o=r.frame??"#b9bdc2",l=r.frameW??3;s.rect(t,e,n,i,o,120);let c=t+l,h=e+l,f=n-l*2,u=i-l*2,d=s.a.createLinearGradient(c,h,c+f*.3,h+u),p=r.glass??"#3e5466";d.addColorStop(0,Cn(p,1.35)),d.addColorStop(.55,p),d.addColorStop(1,Cn(p,.7)),s.a.fillStyle=d,s.a.fillRect(c,h,f,u),s.gloss(c,h,f,u,r.glassGloss??225);let g=r.kind??"home",x=r.curtains!==!1&&a.chance(r.curtainChance??.5);if(x){let v=a.pick(["#d8cdb8","#c9b9a0","#e8e0d0","#b8c4cc","#d9c2b0"]),y=f*a.range(.2,.5);s.a.globalAlpha=.55,s.rect(c,h,y,u,v),a.chance(.5)&&s.rect(c+f-y*.8,h,y*.8,u,v),s.a.globalAlpha=1}else if(r.blinds||a.chance(.2)){s.a.globalAlpha=.35;for(let v=h;v<h+u*a.range(.3,1);v+=3)s.rect(c,v,f,1.5,"#dfe3e6");s.a.globalAlpha=1}r.mullion!==!1&&f>18&&s.rect(t+n/2-1,e,2,i,o,120);let m=a.next(),_=_f(a,g);s.light(c,h,f,u,_,m),x&&a.chance(.6)&&(s.e.globalAlpha=.45,s.e.fillStyle="#000",s.e.fillRect(c,h,f*.3,u),s.e.globalAlpha=1),r.mullion!==!1&&f>18&&(s.e.fillStyle="#000",s.e.fillRect(t+n/2-1,e,2,i))}function Vi(s,t){let e=s.rng,n=t.bays,i=t.floors,r=N/n,a=N/i;if(s.rect(0,0,N,N,t.bg,t.bgGloss??20),t.tiles){s.a.globalAlpha=.12;for(let o=0;o<N;o+=t.tiles)s.rect(0,o,N,1,"#000");for(let o=0;o<N;o+=t.tiles){let l=o/t.tiles%2?t.tiles:0;for(let c=l;c<N;c+=t.tiles*2)s.rect(c,o,1,t.tiles,"#000")}s.a.globalAlpha=1}s.noise(t.noise??14,.6,2);for(let o=0;o<i;o++){t.slab&&s.rect(0,o*a+a-t.slab,N,t.slab,t.slabCol??Cn(t.bg,.85),30);for(let l=0;l<n;l++){let c=r*(t.winW??.6),h=a*(t.winH??.55),f=l*r+(r-c)/2+(t.winOffX??0)*r,u=o*a+(a-h)*(t.winY??.35);t.skip&&e.chance(t.skip)||(Mr(s,f,u,c,h,t.win||{}),t.sill&&s.rect(f-2,u+h,c+4,4,Cn(t.bg,1.1),30))}}s.streaks(t.streaks??50,t.streakA??.07)}function jl(s,t){let e=s.rng;s.meta&&(s.meta.curtain={bays:t.bays,floors:t.floors,sub:!!t.subMullion});let n=t.bays,i=t.floors,r=N/n,a=N/i;for(let o=0;o<i;o++)for(let l=0;l<n;l++){let c=l*r,h=o*a,f=s.a.createLinearGradient(c,h,c+r*.4,h+a),u=t.glass,d=e.range(.9,1.12);f.addColorStop(0,Cn(u,1.3*d)),f.addColorStop(1,Cn(u,.8*d)),s.a.fillStyle=f,s.a.fillRect(c,h,r,a),s.gloss(c,h,r,a,235);let p=e.next(),g=_f(e,"office");s.light(c,h+a*.12,r,a*.7,g,p),s.e.globalAlpha=.5,s.e.fillStyle="#ffffff",s.e.fillRect(c,h+a*.12,r,3),s.e.globalAlpha=1,s.rect(c,h+a*.82,r,a*.18,t.spandrel,140),s.light(c,h+a*.82,r,a*.18,"#000",1)}for(let o=0;o<=n;o++)s.rect(o*r-2,0,4,N,t.mullion,160),s.e.fillStyle="#000",s.e.fillRect(o*r-2,0,4,N),t.subMullion&&(s.rect(o*r+r/2-1,0,2,N,t.mullion,160),s.e.fillRect(o*r+r/2-1,0,2,N))}function fs(s,t,e={}){let n=s.rng;s.rect(0,0,N,N,t,e.gloss??15);let i=e.speck??4e3;for(let r=0;r<i;r++){let a=n.range(e.lo??.75,e.hi??1.25);s.a.fillStyle=Cn(t,a);let o=n.range(1,e.size??3);s.a.fillRect(n.next()*N,n.next()*N,o,o)}}yt("WHITE",{tile:4},s=>{s.rect(0,0,N,N,"#ffffff",20)});yt("WHITE_GLOSS",{tile:4},s=>{s.rect(0,0,N,N,"#ffffff",170)});yt("PAINT",{tile:4},s=>{s.rect(0,0,N,N,"#f2f2f2",60),s.noise(10,.4,2),s.streaks(20,.05)});yt("ASPHALT",{tile:8},s=>{let t=s.rng;fs(s,"#4a4b4f",{speck:9e3,lo:.7,hi:1.35,size:2.5,gloss:25});for(let e=0;e<5;e++)s.a.globalAlpha=t.range(.15,.35),s.rect(t.next()*N,t.next()*N,t.range(40,160),t.range(30,120),t.chance(.5)?"#3a3b3e":"#56575b");s.a.globalAlpha=.5,s.a.strokeStyle="#2a2b2d",s.a.lineWidth=1.2;for(let e=0;e<10;e++){s.a.beginPath();let n=t.next()*N,i=t.next()*N;s.a.moveTo(n,i);for(let r=0;r<8;r++)n+=t.range(-25,25),i+=t.range(-25,25),s.a.lineTo(n,i);s.a.stroke()}s.a.globalAlpha=1});yt("ASPHALT_LIGHT",{tile:8},s=>{fs(s,"#606166",{speck:8e3,lo:.75,hi:1.3,size:2.5,gloss:20})});yt("SIDEWALK",{tile:3},s=>{let t=s.rng,e=6,n=N/e;for(let i=0;i<e;i++)for(let r=0;r<e*2;r++){let a=t.pick(["#a8a6a0","#b2b0aa","#9e9c97","#aeaaa2"]);s.rect(r*n/2*1+i%2*n/4,i*n,n/2-3,n-3,a,35)}s.a.globalAlpha=.35;for(let i=0;i<e;i++)s.rect(0,i*n-3,N,3,"#6f6e6a");s.a.globalAlpha=1,s.noise(14,.6,2)});yt("SIDEWALK_RED",{tile:2.4},s=>{let t=s.rng,e=8,n=N/e;for(let i=0;i<e;i++)for(let r=0;r<e/2;r++){let a=t.pick(["#9b6a5a","#8d5f52","#a77565","#94675b","#b08a78"]);s.rect(r*n*2+i%2*n,i*n,n*2-3,n-3,a,30)}s.noise(12,.6,2)});yt("TACTILE",{tile:.6},s=>{s.rect(0,0,N,N,"#d9b228",60),s.a.fillStyle="#e8c33a";for(let t=0;t<4;t++)for(let e=0;e<4;e++)s.a.beginPath(),s.a.arc(64+e*128,64+t*128,34,0,Math.PI*2),s.a.fill();s.a.strokeStyle="#a8861c",s.a.lineWidth=6,s.a.strokeRect(0,0,N,N)});yt("CONCRETE",{tile:4},s=>{fs(s,"#a3a19b",{speck:6e3,lo:.85,hi:1.12,size:3,gloss:20}),s.streaks(30,.05)});yt("CONCRETE_DARK",{tile:4},s=>{fs(s,"#77756f",{speck:6e3,lo:.85,hi:1.12,size:3}),s.streaks(40,.08)});yt("GRASS",{tile:4},s=>{let t=s.rng;s.rect(0,0,N,N,"#4f6b34",10);for(let e=0;e<14e3;e++)s.a.fillStyle=t.pick(["#5b7a3a","#46602e","#6a8a45","#3f5729","#738f4a"]),s.a.fillRect(t.next()*N,t.next()*N,1.5,t.range(2,6))});yt("GRAVEL",{tile:3},s=>{let t=s.rng;s.rect(0,0,N,N,"#b9b4a8",15);for(let e=0;e<12e3;e++){s.a.fillStyle=t.pick(["#cfcabe","#a8a296","#bdb8ad","#9a958a","#e0dbcf"]);let n=t.range(1.5,4);s.a.fillRect(t.next()*N,t.next()*N,n,n*.8)}});yt("DIRT",{tile:4},s=>{fs(s,"#7d6a52",{speck:8e3,lo:.8,hi:1.2,size:3})});yt("STONE_PATH",{tile:3},s=>{let t=s.rng;s.rect(0,0,N,N,"#6c6a64",10);for(let e=0;e<4;e++)for(let n=0;n<3;n++)s.rect(n*171+e%2*85+4,e*128+4,163,120,t.pick(["#a29d93","#9a958b","#aca79c","#8f8a80"]),40);s.noise(16,.7,2)});yt("PLAZA",{tile:4},s=>{let t=s.rng;for(let e=0;e<4;e++)for(let n=0;n<4;n++)s.rect(n*128,e*128,126,126,t.pick(["#c9c3b7","#beb8ac","#d2ccc0","#b8b2a6"]),70);s.noise(10,.5,2)});yt("WOOD",{tile:2},s=>{let t=s.rng;for(let e=0;e<8;e++){let n=t.pick(["#7a5534","#6e4b2e","#85603c","#73502f"]);s.rect(0,e*64,N,62,n,30);for(let i=0;i<30;i++)s.a.globalAlpha=.2,s.rect(t.next()*N,e*64+t.next()*60,t.range(20,120),1,"#3d2a18");s.a.globalAlpha=1}});yt("METAL",{tile:2},s=>{fs(s,"#8d9196",{speck:3e3,lo:.9,hi:1.1,size:2,gloss:150})});yt("GRATING",{tile:1},s=>{s.rect(0,0,N,N,"#2a2b2d",60);for(let t=0;t<N;t+=16)s.rect(t,0,6,N,"#77797d",140);for(let t=0;t<N;t+=64)s.rect(0,t,N,6,"#77797d",140)});yt("CORRUGATED",{tile:3},s=>{for(let t=0;t<N;t+=16){let e=s.a.createLinearGradient(t,0,t+16,0);e.addColorStop(0,"#8e959a"),e.addColorStop(.5,"#b6bdc2"),e.addColorStop(1,"#7c8388"),s.a.fillStyle=e,s.a.fillRect(t,0,16,N)}s.gloss(0,0,N,N,90),s.streaks(60,.12,"90,60,40")});yt("BLOCKWALL",{tile:1.6},s=>{let t=s.rng;s.rect(0,0,N,N,"#8c8a84",10);let e=N/4,n=N/2;for(let i=0;i<4;i++)for(let r=-1;r<3;r++)s.rect(r*n+i%2*n/2+3,i*e+3,n-6,e-6,t.pick(["#a9a69f","#a19e97","#b0ada6"]),20);s.noise(16,.7,2),s.streaks(30,.1)});yt("BRICK",{tile:2},s=>{let t=s.rng;s.rect(0,0,N,N,"#d8d0c4",10);let e=N/16,n=N/6;for(let i=0;i<16;i++)for(let r=-1;r<7;r++)s.rect(r*n+i%2*n/2+2,i*e+2,n-4,e-4,t.pick(["#8e4a36","#9b5440","#83432f","#a35e48"]),25);s.noise(12,.5,2)});yt("ROOF_CONCRETE",{tile:6},s=>{fs(s,"#8f8e8a",{speck:7e3,lo:.85,hi:1.12,size:3});let t=s.rng;for(let e=0;e<8;e++)s.a.globalAlpha=.12,s.rect(t.next()*N,t.next()*N,t.range(60,200),t.range(60,200),"#4c4a46");s.a.globalAlpha=.3;for(let e=0;e<N;e+=128)s.rect(e,0,2,N,"#5b5a56"),s.rect(0,e,N,2,"#5b5a56");s.a.globalAlpha=1});function Ql(s,t){let e=s.rng;s.rect(0,0,N,N,Cn(t,.6),80);let n=12,i=10,r=N/n,a=N/i;for(let o=0;o<n;o++){for(let l=0;l<i;l++){let c=s.a.createLinearGradient(l*a,0,l*a+a,0),h=e.range(.92,1.08);c.addColorStop(0,Cn(t,.7*h)),c.addColorStop(.45,Cn(t,1.15*h)),c.addColorStop(1,Cn(t,.75*h)),s.a.fillStyle=c,s.a.fillRect(l*a,o*r,a,r-3)}s.rect(0,o*r+r-4,N,4,Cn(t,.45))}s.gloss(0,0,N,N,110)}yt("ROOF_TILE_GREY",{tile:3},s=>Ql(s,"#5c6066"));yt("ROOF_TILE_BLUE",{tile:3},s=>Ql(s,"#3f5368"));yt("ROOF_TILE_BROWN",{tile:3},s=>Ql(s,"#6e4e3e"));yt("ROOF_TILE_GREEN",{tile:3},s=>Ql(s,"#4f7766"));yt("ROOF_METAL",{tile:3},s=>{for(let t=0;t<N;t+=32)s.rect(t,0,28,N,"#7d8a8f",120),s.rect(t+28,0,4,N,"#5a6569",120);s.streaks(40,.08,"80,50,30")});yt("RAIL_TRACK",{tile:4},s=>{fs(s,"#6d6a64",{speck:12e3,lo:.6,hi:1.4,size:4});for(let t=0;t<N;t+=64)s.rect(40,t,N-80,22,"#5a4b3c",10)});yt("BARK",{tile:1},s=>{let t=s.rng;s.rect(0,0,N,N,"#4b3a2c",10);for(let e=0;e<300;e++)s.a.globalAlpha=.4,s.rect(t.next()*N,t.next()*N,t.range(2,6),t.range(30,120),t.pick(["#2f241b","#5e4a39"]));s.a.globalAlpha=1});yt("FOLIAGE",{tile:2},s=>{let t=s.rng;s.rect(0,0,N,N,"#9a9a9a",30);for(let e=0;e<2600;e++){let n=t.range(.55,1.25);s.a.fillStyle=Cn("#c8c8c8",n),s.a.beginPath(),s.a.ellipse(t.next()*N,t.next()*N,t.range(4,11),t.range(3,7),t.next()*3,0,Math.PI*2),s.a.fill()}});yt("BLOSSOM",{tile:2},s=>{let t=s.rng;s.rect(0,0,N,N,"#e9b8c8",20);for(let e=0;e<4e3;e++)s.a.fillStyle=t.pick(["#f7d6e0","#f2c4d2","#fbe6ec","#e4a7ba","#ffffff","#d993a8"]),s.a.beginPath(),s.a.arc(t.next()*N,t.next()*N,t.range(2,6),0,Math.PI*2),s.a.fill()});yt("WATER_DARK",{tile:4},s=>{s.rect(0,0,N,N,"#2b3b44",240)});yt("SHOJI",{tile:1.8},s=>{s.rect(0,0,N,N,"#efe8d8",10),s.light(0,0,N,N,"#ffd9a0",.3);for(let t=0;t<=4;t++)s.rect(t*128-6,0,12,N,"#5a3d22"),s.e.fillStyle="#000",s.e.fillRect(t*128-6,0,12,N);for(let t=0;t<=6;t++)s.rect(0,t*85-4,N,8,"#5a3d22"),s.e.fillStyle="#000",s.e.fillRect(0,t*85-4,N,8)});yt("F_GLASS_BLUE",{bays:4,floors:4},s=>jl(s,{bays:4,floors:4,glass:"#46647e",spandrel:"#2c3a46",mullion:"#9aa6b0",subMullion:!0}));yt("F_GLASS_TEAL",{bays:4,floors:4},s=>jl(s,{bays:4,floors:4,glass:"#3f6d6c",spandrel:"#24403f",mullion:"#c9d0d3"}));yt("F_GLASS_DARK",{bays:4,floors:4},s=>jl(s,{bays:4,floors:4,glass:"#2f3540",spandrel:"#1b1f26",mullion:"#585f68",subMullion:!0}));yt("F_GLASS_SILVER",{bays:4,floors:4},s=>jl(s,{bays:4,floors:4,glass:"#7d8a96",spandrel:"#aab3bb",mullion:"#d7dde2"}));yt("F_OFFICE_PUNCH",{bays:4,floors:4},s=>Vi(s,{bays:4,floors:4,bg:"#c9bfae",winW:.62,winH:.5,slab:6,win:{kind:"office",frame:"#8f959a",glass:"#43586a",blinds:!0},sill:!0}));yt("F_OFFICE_RIBBON",{bays:2,floors:4},s=>{let t=s.rng;s.rect(0,0,N,N,"#e4e2dc",30),s.noise(10,.5,2),s.meta&&(s.meta.ribbons=[0,1,2,3].map(e=>({v0:1-(e*128+104)/N,v1:1-(e*128+34)/N})));for(let e=0;e<4;e++){let n=e*128+34,i=70,r=s.a.createLinearGradient(0,n,0,n+i);r.addColorStop(0,"#5f7a90"),r.addColorStop(1,"#2e3e4c"),s.a.fillStyle=r,s.a.fillRect(0,n,N,i),s.gloss(0,n,N,i,230);for(let a=0;a<N;a+=64)s.light(a,n,64,i,_f(t,"office"),t.next()),s.rect(a,n,3,i,"#c9ced2",150),s.e.fillStyle="#000",s.e.fillRect(a,n,3,i)}s.streaks(40,.06)});yt("F_OFFICE_GRID",{bays:4,floors:4},s=>Vi(s,{bays:4,floors:4,bg:"#8e9296",winW:.78,winH:.66,winY:.4,slab:10,slabCol:"#a9adb1",win:{kind:"office",frame:"#5d6267",glass:"#3a4b59",blinds:!0,frameW:4}}));yt("F_TILE_BROWN",{bays:4,floors:4},s=>Vi(s,{bays:4,floors:4,bg:"#8a6450",tiles:8,winW:.5,winH:.5,sill:!0,win:{kind:"home",frame:"#c2c4c6"},streaks:60,streakA:.1}));yt("F_TILE_BEIGE",{bays:4,floors:4},s=>Vi(s,{bays:4,floors:4,bg:"#cdb99a",tiles:8,winW:.55,winH:.5,sill:!0,win:{kind:"office",frame:"#9ea3a8",blinds:!0}}));yt("F_TILE_WHITE",{bays:4,floors:4},s=>Vi(s,{bays:4,floors:4,bg:"#e2ddd3",tiles:8,winW:.6,winH:.52,win:{kind:"office",frame:"#a6abb0"},streakA:.1}));yt("F_TILE_GREY",{bays:4,floors:4},s=>Vi(s,{bays:4,floors:4,bg:"#9a9893",tiles:8,winW:.55,winH:.48,win:{kind:"home",frame:"#c4c6c8"},streakA:.12}));yt("F_TILE_PINK",{bays:4,floors:4},s=>Vi(s,{bays:4,floors:4,bg:"#d4b1a6",tiles:8,winW:.5,winH:.5,sill:!0,win:{kind:"home"}}));yt("F_PANEL_GREEN",{bays:4,floors:4},s=>Vi(s,{bays:4,floors:4,bg:"#8fa39a",winW:.66,winH:.55,slab:8,slabCol:"#e0e2dc",win:{kind:"office",frame:"#e0e2e4"}}));yt("F_COMMERCIAL",{bays:2,floors:4},s=>{let t=s.rng;s.rect(0,0,N,N,t.pick(["#d9d4ca","#c8ccce","#e0d8c8"]),25),s.noise(12,.5,2);for(let e=0;e<4;e++){for(let n=0;n<2;n++){let i=n*256+18,r=e*128+26;if(Mr(s,i,r,220,84,{kind:t.chance(.5)?"shop":"office",frame:"#9aa0a5",curtainChance:.2,blinds:t.chance(.4)}),t.chance(.6)){let l=t.pick(["#d6332e","#e8a33a","#2e6fd6","#1f9a5b","#ffffff","#f2e33a"]);s.rect(i+10,r+8,t.range(60,180),18,l,60),s.light(i+10,r+8,120,18,l,t.next()*.5)}}s.rect(0,e*128+120,N,8,"#a8a49c",30)}s.streaks(40,.08)});yt("F_KARAOKE",{bays:3,floors:4},s=>{let t=s.rng;s.rect(0,0,N,N,"#3a3446",40);for(let e=0;e<4;e++)for(let n=0;n<3;n++){let i=n*170+20,r=e*128+24,a=130,o=80;s.wins.push([i,r,a,o,"karaoke"]);let l=t.pick(["#ff4fa3","#7a5cff","#2ad1ff","#ffcc33","#ff6040"]);s.rect(i,r,a,o,Cn(l,.45),200),s.light(i,r,a,o,l,t.next()*.7),s.rect(i,r+o,a,4,"#888",100)}s.streaks(20,.05)});yt("F_APT_BALCONY",{bays:2,floors:4},s=>{let t=s.rng;s.rect(0,0,N,N,t.pick(["#e6e1d6","#d9d5cc","#efe9de"]),20),s.noise(10,.4,2);for(let e=0;e<4;e++)for(let n=0;n<2;n++){let i=n*256+30,r=e*128+18;Mr(s,i,r,196,100,{kind:"home",frame:"#b9bcbf",curtainChance:.85,glass:"#495a66"}),s.rect(n*256,e*128,6,128,"#c8c3b8",10)}});yt("F_APT_CORRIDOR",{bays:2,floors:4},s=>{let t=s.rng,e=t.pick(["#d8d3c8","#cfd2d0","#e3ddd0"]);s.rect(0,0,N,N,e,15),s.noise(10,.4,2);for(let n=0;n<4;n++)for(let i=0;i<2;i++){let r=i*256,a=n*128,o=t.pick(["#7a5a40","#5d6d7a","#8a8f94","#6b4a3a","#a7a196"]);s.rect(r+30,a+22,62,106,o,60),s.rect(r+80,a+70,6,10,"#d8d8d8",160),s.rect(r+32,a+24,58,2,Cn(o,1.3)),s.rect(r+120,a+40,90,46,"#9fb0ba",160),s.rect(r+120,a+40,90,46,"rgba(255,255,255,0.25)"),s.light(r+122,a+42,86,42,t.pick($l),t.next());for(let l=0;l<5;l++)s.rect(r+120,a+44+l*9,90,2,"#7d8a90");s.rect(r+225,a+50,22,30,"#b8b6ae",40),s.rect(r+50,a+10,20,8,"#fff6dd",100),s.light(r+50,a+10,20,8,"#fff2cc",.02)}});yt("F_APT_PLAIN",{bays:3,floors:4},s=>Vi(s,{bays:3,floors:4,bg:"#dcd6ca",winW:.32,winH:.35,skip:.35,win:{kind:"home",frame:"#bbbec1",glass:"#7e909a"},streakA:.09}));yt("F_HOUSE_WHITE",{bays:2,floors:2},s=>{let t=s.rng;s.rect(0,0,N,N,t.pick(["#ebe6dc","#e4e0d6","#f0ece2"]),20);for(let e=0;e<N;e+=16)s.rect(0,e,N,2,"rgba(0,0,0,0.06)");s.noise(8,.4,2);for(let e=0;e<2;e++)for(let n=0;n<2;n++){if(t.chance(.25))continue;let i=t.range(90,150),r=t.range(80,140);Mr(s,n*256+(256-i)/2,e*256+60,i,r,{kind:"home",frame:"#c0c3c6",curtainChance:.8})}s.streaks(20,.05)});yt("F_HOUSE_BEIGE",{bays:2,floors:2},s=>{let t=s.rng;s.rect(0,0,N,N,t.pick(["#cbb999","#d4c3a3","#bfae90"]),15),s.noise(16,.6,2);for(let e=0;e<2;e++)for(let n=0;n<2;n++){if(t.chance(.25))continue;let i=t.range(90,150),r=t.range(80,130);Mr(s,n*256+(256-i)/2,e*256+60,i,r,{kind:"home",frame:"#8c7a62",curtainChance:.8})}s.streaks(30,.07)});yt("F_HOUSE_DARK",{bays:2,floors:2},s=>{let t=s.rng;s.rect(0,0,N,N,"#5c5f63",15);for(let e=0;e<N;e+=12)s.rect(e,0,2,N,"rgba(0,0,0,0.25)");for(let e=0;e<2;e++)for(let n=0;n<2;n++)t.chance(.3)||Mr(s,n*256+60,e*256+70,130,110,{kind:"home",frame:"#2c2e30",curtainChance:.8})});yt("F_WOOD_MACHIYA",{bays:2,floors:2},s=>{let t=s.rng;s.rect(0,0,N,N,"#4a3424",15);for(let e=0;e<N;e+=10)s.rect(e,0,2,N,"rgba(0,0,0,0.25)");for(let e=0;e<2;e++)for(let n=0;n<2;n++){let i=n*256+34,r=e*256+50,a=188,o=150;s.rect(i,r,a,o,"#efe2c4",10),s.light(i,r,a,o,"#ffc884",t.next()*.8);for(let l=0;l<a;l+=14)s.rect(i+l,r,6,o,"#3a2818"),s.e.fillStyle="#000",s.e.fillRect(i+l,r,6,o)}});yt("F_BLANK",{bays:1,floors:1,tile:6},s=>{let t=s.rng;s.rect(0,0,N,N,t.pick(["#bdb8ae","#c9c4ba","#a9a59c"]),15),s.noise(14,.6,3),s.a.globalAlpha=.2;for(let e=0;e<N;e+=128)s.rect(0,e,N,2,"#5a5852");for(let e=0;e<N;e+=170)s.rect(e,0,2,N,"#5a5852");s.a.globalAlpha=1,s.streaks(70,.12)});yt("F_BLANK_DARK",{bays:1,floors:1,tile:6},s=>{s.rect(0,0,N,N,"#6d6a66",15),s.noise(14,.6,3),s.streaks(60,.12)});yt("G_SHOP",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,N,N,"#2a2a2c",40);for(let e=0;e<2;e++){let n=e*256+10,i=70,r=236,a=400;s.rect(n,i,r,a,"#d9d4c8",200);for(let o=0;o<4;o++){s.rect(n+10,i+60+o*80,r-20,8,"#8a8a8a");for(let l=0;l<14;l++)s.rect(n+14+l*15,i+34+o*80,11,26,t.pick(["#d84a3a","#3a7ad8","#f0c83a","#5ab84a","#ffffff","#e87ab8","#333"]))}s.light(n,i,r,a,"#fff4e4",0),s.e.globalAlpha=.4,s.e.fillStyle="#000";for(let o=0;o<4;o++)s.e.fillRect(n+14,i+34+o*80,r-28,26);s.e.globalAlpha=1,s.rect(n,i,r,6,"#888",150),s.rect(n+r/2-2,i,4,a,"#777",150)}s.rect(0,0,N,64,"#3c3c40",40)});yt("G_RESTAURANT",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,N,N,"#3b2a1e",30);for(let e=0;e<2;e++){let n=e*256+16,i=90,r=224,a=380;s.rect(n,i,r,a,"#c08850",180);for(let o=0;o<3;o++)s.rect(n+20+o*70,i+250,50,12,"#5a3a22");for(let o=0;o<4;o++)s.a.fillStyle="rgba(40,25,15,0.6)",s.a.beginPath(),s.a.arc(n+30+o*55,i+210,14,0,7),s.a.fill(),s.a.fillRect(n+18+o*55,i+222,24,40);s.light(n,i,r,a,"#ffb866",0),s.rect(n,i,r,8,"#2a1a10");for(let o=0;o<r;o+=32)s.rect(n+o,i,4,a,"#2a1a10")}s.rect(0,0,N,70,"#6a1c1c",40)});yt("G_SHUTTER",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,N,N,"#5d5f62",40);for(let e=0;e<2;e++){let n=e*256+12,i=232;for(let r=60;r<N;r+=10)s.rect(n,r,i,8,t.chance(.02)?"#7d7f82":"#a3a6a9",120),s.rect(n,r+8,i,2,"#6c6e70",50);s.streaks(8,.08)}});yt("G_KONBINI",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,N,N,"#e8e8e8",60);for(let e=0;e<2;e++){let n=e*256+6,i=40,r=244,a=430;s.rect(n,i,r,a,"#f4f6f8",210);for(let o=0;o<5;o++){for(let l=0;l<18;l++)s.rect(n+8+l*13,i+120+o*56,10,22,t.pick(["#ff5a4a","#3a8ae8","#ffd84a","#6ac85a","#ffffff","#ff9ad0","#8a5a3a"]));s.rect(n+6,i+144+o*56,r-12,6,"#b0b4b8")}s.light(n,i,r,a,"#ffffff",0),s.rect(n+r/2-2,i,4,a,"#c8ccd0",150)}});yt("G_LOBBY",{bays:2,floors:1},s=>{s.rect(0,0,N,N,"#2f3338",80);for(let t=0;t<4;t++){let e=t*128+6,n=30,i=116,r=470;s.rect(e,n,i,r,"#6a7a86",230),s.light(e,n+200,i,r-200,"#ffe8c4",0),s.light(e,n,i,200,"#7a6a52",0)}});yt("G_WOODSHOP",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,N,N,"#4a3220",20);for(let e=0;e<2;e++){let n=e*256+20,i=110,r=216,a=400;s.rect(n,i,r,a,"#f1e3c2",30),s.light(n,i,r,a,"#ffbe70",t.next()*.3);for(let l=0;l<=r;l+=54)s.rect(n+l-4,i,8,a,"#3a2616"),s.e.fillStyle="#000",s.e.fillRect(n+l-4,i,8,a);let o=t.pick(["#1f2f5a","#7a1f1f","#2c2c2c","#5a3a1a"]);s.rect(n,i,r,120,o,10),s.e.fillStyle="#000",s.e.fillRect(n,i,r,120);for(let l=1;l<4;l++)s.rect(n+r*l/4-2,i+30,4,90,"#000")}});yt("G_GARAGE",{bays:1,floors:1},s=>{s.rect(0,0,N,N,"#3a3a3c",20);for(let t=40;t<N;t+=24)s.rect(20,t,N-40,20,"#9da0a3",100)});yt("G_APT_ENTRANCE",{bays:2,floors:1},s=>{s.rect(0,0,N,N,"#cfc8bb",20),s.rect(150,90,212,420,"#55626c",220),s.light(150,90,212,420,"#ffeccc",0),s.rect(254,90,4,420,"#999",150);for(let t=0;t<6;t++)s.rect(30+t%2*50,160+Math.floor(t/2)*50,44,40,"#a8aaa8",80)});yt("PANEL_GRID",{tile:1},s=>{s.rect(0,0,N,N,"#e2e6e6",70),s.noise(8,.4,2),s.rect(0,0,N,10,"#9aa2a4",60),s.rect(0,0,10,N,"#9aa2a4",60),s.a.globalAlpha=.35,s.rect(N/2-3,0,6,N,"#b8bebf"),s.rect(0,N/2-3,N,6,"#b8bebf"),s.a.globalAlpha=1;for(let t=0;t<8;t++)for(let e=0;e<8;e++)(t===0||e===0)&&s.rect(t*64+2,e*64+2,5,5,"#6a7072",150);s.streaks(10,.06)});yt("SOLAR",{tile:1},s=>{s.rect(0,0,N,N,"#1b2948",215);for(let t=0;t<N;t+=64)s.rect(t,0,3,N,"#6f82a8",230),s.rect(0,t,N,3,"#6f82a8",230);s.rect(0,0,N,8,"#c8ccd0",160),s.rect(0,0,8,N,"#c8ccd0",160)});yt("LOUVER",{tile:.5},s=>{for(let t=0;t<N;t+=32){let e=s.a.createLinearGradient(0,t,0,t+32);e.addColorStop(0,"#d8d8d2"),e.addColorStop(.6,"#a8a8a2"),e.addColorStop(1,"#4a4a48"),s.a.fillStyle=e,s.a.fillRect(0,t,N,32)}s.gloss(0,0,N,N,60)});yt("DOOR_STEEL",{tile:1},s=>{s.rect(0,0,N,N,"#8a8f94",110),s.noise(10,.5,2),s.a.globalAlpha=.4,s.rect(20,20,N-40,N-40,"#9da2a6"),s.a.globalAlpha=1,s.rect(N-90,N/2-10,50,16,"#d8d8d8",200),s.streaks(20,.08,"90,60,40")});yt("BRICK_RED",{tile:1.2},s=>{let t=s.rng;s.rect(0,0,N,N,"#8a8070",10);let e=32,n=96;for(let i=0;i<N;i+=e)for(let r=-n;r<N;r+=n){let a=i/e%2?n/2:0;s.rect(r+a+3,i+3,n-6,e-6,t.pick(["#8e4a36","#7a3e2e","#9a5640","#84462f","#a0604a"]),20)}s.noise(16,.6,2)});yt("TILE_SMALL",{tile:.6},s=>{let t=s.rng;for(let e=0;e<N;e+=32)for(let n=0;n<N;n+=32)s.rect(n+2,e+2,28,28,t.pick(["#d8d4cc","#cfcac0","#e0dcd4","#c4c0b6"]),150);s.a.globalAlpha=.6;for(let e=0;e<N;e+=32)s.rect(0,e,N,2,"#7a7670");for(let e=0;e<N;e+=32)s.rect(e,0,2,N,"#7a7670");s.a.globalAlpha=1});yt("CHAINLINK",{tile:1},s=>{s.rect(0,0,N,N,"#3a4038",30),s.a.strokeStyle="#b8bcb6",s.a.lineWidth=4;for(let t=-N;t<N*2;t+=40)s.a.beginPath(),s.a.moveTo(t,0),s.a.lineTo(t+N,N),s.a.stroke(),s.a.beginPath(),s.a.moveTo(t,N),s.a.lineTo(t+N,0),s.a.stroke();s.gloss(0,0,N,N,100)});yt("NETTING",{tile:2},s=>{s.rect(0,0,N,N,"#4a6a8c",30),s.a.globalAlpha=.35;for(let t=0;t<N;t+=8)s.rect(t,0,2,N,"#1e2e40"),s.rect(0,t,N,2,"#1e2e40");s.a.globalAlpha=1,s.streaks(30,.12)});async function td(s,t){let e=yr.length,n=new Uint8Array(N*N*4*e),i=new Uint8Array(Fe*Fe*4*e),r=new xf;for(let c=0;c<e;c++)r.reset(1e3+c*77),r.wins=[],r.meta=ai[c],yr[c].draw(r),r.wins.length&&!yr[c].name.startsWith("G_")&&(ai[c].wins=r.wins.map(([h,f,u,d,p])=>({u0:h/N,u1:(h+u)/N,v0:1-(f+d)/N,v1:1-f/N,kind:p}))),r.wins=null,r.meta=null,r.toLayers(n,i,c,yr[c].name.startsWith("G_")),t&&t((c+1)/e),c%4===3&&await new Promise(h=>setTimeout(h,0));let a=Math.min(8,s.capabilities.getMaxAnisotropy()),o=new is(n,N,N,e);o.colorSpace=Ue,o.wrapS=o.wrapT=Ts,o.generateMipmaps=!0,o.minFilter=vn,o.magFilter=He,o.anisotropy=a,o.needsUpdate=!0;let l=new is(i,Fe,Fe,e);return l.colorSpace=Ue,l.wrapS=l.wrapT=Ts,l.generateMipmaps=!0,l.minFilter=vn,l.magFilter=He,l.needsUpdate=!0,{albedo:o,emissive:l,count:e}}var ae={x0:-1200,x1:1e3,z0:-1200,z1:1200,coastX:1e3,chunk:80},On={towers:{block:[90,150],lot:[34,60],street:"street",sidewalk:5,lamps:"modern",trees:.6,signs:.2,neon:.1},office:{block:[60,110],lot:[22,40],street:"street",sidewalk:4,lamps:"modern",trees:.5,signs:.35,neon:.2},neon:{block:[40,80],lot:[8,18],street:"street",sidewalk:3,lamps:"shop",trees:.15,signs:1,neon:1},entertainment:{block:[36,70],lot:[8,16],street:"lane",sidewalk:0,lamps:"shop",trees:.05,signs:1,neon:1},upscale:{block:[55,85],lot:[14,30],street:"street",sidewalk:5,lamps:"classic",trees:.8,signs:.5,neon:.5},mixed:{block:[45,85],lot:[9,20],street:"street",sidewalk:2.5,lamps:"modern",trees:.3,signs:.55,neon:.45},residential:{block:[38,75],lot:[8,16],street:"lane",sidewalk:0,lamps:"pole",trees:.35,signs:.12,neon:.08},oldtown:{block:[32,60],lot:[6,12],street:"lane",sidewalk:0,lamps:"lantern",trees:.3,signs:.6,neon:.25},harbor:{block:[80,140],lot:[30,60],street:"street",sidewalk:3,lamps:"modern",trees:.2,signs:.1,neon:.05},park:{block:[400,400],lot:[400,400],street:"lane",sidewalk:0,lamps:"classic",trees:1,signs:0,neon:0}},tc=[{id:"nishishinjuku",name:"Nishi-Shinjuku",jp:"\u897F\u65B0\u5BBF",type:"towers",x:-820,z:-470},{id:"shinjuku",name:"Shinjuku",jp:"\u65B0\u5BBF",type:"neon",x:-440,z:-430},{id:"kabukicho",name:"Kabukich\u014D",jp:"\u6B4C\u821E\u4F0E\u753A",type:"entertainment",x:-430,z:-730},{id:"ikebukuro",name:"Ikebukuro",jp:"\u6C60\u888B",type:"neon",x:-330,z:-1070},{id:"koenji",name:"K\u014Denji",jp:"\u9AD8\u5186\u5BFA",type:"residential",x:-1010,z:-930},{id:"nakano",name:"Nakano",jp:"\u4E2D\u91CE",type:"mixed",x:-1e3,z:-620},{id:"yoyogi",name:"Yoyogi Park",jp:"\u4EE3\u3005\u6728\u516C\u5712",type:"park",x:-1040,z:-60},{id:"harajuku",name:"Harajuku",jp:"\u539F\u5BBF",type:"mixed",x:-760,z:-150},{id:"shibuya",name:"Shibuya",jp:"\u6E0B\u8C37",type:"neon",x:-470,z:230},{id:"nakameguro",name:"Naka-Meguro",jp:"\u4E2D\u76EE\u9ED2",type:"residential",x:-640,z:760},{id:"setagaya",name:"Setagaya",jp:"\u4E16\u7530\u8C37",type:"residential",x:-1010,z:520},{id:"ebisu",name:"Ebisu",jp:"\u6075\u6BD4\u5BFF",type:"mixed",x:-260,z:640},{id:"meguro",name:"Meguro",jp:"\u76EE\u9ED2",type:"residential",x:-340,z:1040},{id:"roppongi",name:"Roppongi",jp:"\u516D\u672C\u6728",type:"office",x:60,z:290},{id:"akasaka",name:"Akasaka",jp:"\u8D64\u5742",type:"mixed",x:30,z:-180},{id:"kagurazaka",name:"Kagurazaka",jp:"\u795E\u697D\u5742",type:"oldtown",x:-90,z:-620},{id:"yanaka",name:"Yanaka",jp:"\u8C37\u4E2D",type:"residential",x:110,z:-980},{id:"akihabara",name:"Akihabara",jp:"\u79CB\u8449\u539F",type:"neon",x:420,z:-660},{id:"asakusa",name:"Asakusa",jp:"\u6D45\u8349",type:"oldtown",x:770,z:-930},{id:"marunouchi",name:"Marunouchi",jp:"\u4E38\u306E\u5185",type:"towers",x:430,z:-270},{id:"ginza",name:"Ginza",jp:"\u9280\u5EA7",type:"upscale",x:420,z:110},{id:"tsukiji",name:"Tsukiji",jp:"\u7BC9\u5730",type:"oldtown",x:780,z:230},{id:"shiba",name:"Shiba Park",jp:"\u829D\u516C\u5712",type:"park",x:400,z:645},{id:"shinagawa",name:"Shinagawa",jp:"\u54C1\u5DDD",type:"office",x:120,z:1020},{id:"harbor",name:"Tokyo Harbor",jp:"\u6771\u4EAC\u6E2F",type:"harbor",x:840,z:720},{id:"ningyocho",name:"Ningy\u014Dch\u014D",jp:"\u4EBA\u5F62\u753A",type:"residential",x:780,z:-420},{id:"hongo",name:"Hong\u014D",jp:"\u672C\u90F7",type:"residential",x:160,z:-720},{id:"azabu",name:"Azabu",jp:"\u9EBB\u5E03",type:"residential",x:-40,z:660},{id:"gotanda",name:"Gotanda",jp:"\u4E94\u53CD\u7530",type:"mixed",x:-620,z:1070},{id:"shimokita",name:"Shimokitazawa",jp:"\u4E0B\u5317\u6CA2",type:"mixed",x:-1e3,z:230}],Aa=[{id:"shinjuku",name:"Shinjuku",jp:"\u65B0\u5BBF",side:"w",at:-470},{id:"shibuya",name:"Shibuya",jp:"\u6E0B\u8C37",side:"w",at:115},{id:"ikebukuro",name:"Ikebukuro",jp:"\u6C60\u888B",side:"n",at:-340},{id:"akihabara",name:"Akihabara",jp:"\u79CB\u8449\u539F",side:"e",at:-650},{id:"tokyo",name:"Tokyo",jp:"\u6771\u4EAC",side:"e",at:-160},{id:"hamamatsucho",name:"Hamamatsuch\u014D",jp:"\u6D5C\u677E\u753A",side:"s",at:330},{id:"gotanda",name:"Ebisu",jp:"\u6075\u6BD4\u5BFF",side:"s",at:-300}],vf=["\u30AB\u30E9\u30AA\u30B1","\u5C45\u9152\u5C4B","\u30E9\u30FC\u30E1\u30F3","\u713C\u8089","\u5BFF\u53F8","\u85AC\u5C40","\u30C9\u30E9\u30C3\u30B0","\u6B6F\u79D1","\u7F8E\u5BB9\u5BA4","\u55AB\u8336","\u4E2D\u83EF\u6599\u7406","\u725B\u4E3C","\u3046\u3069\u3093","\u305D\u3070","\u713C\u9CE5","\u30DB\u30C6\u30EB","\u6F2B\u753B\u55AB\u8336","\u30B2\u30FC\u30E0","\u53E4\u7740","\u66F8\u5E97","\u9903\u5B50","\u5929\u3077\u3089","\u30AB\u30D5\u30A7","\u30D0\u30FC","\u30B9\u30CA\u30C3\u30AF","\u30DB\u30EB\u30E2\u30F3","\u97D3\u56FD\u6599\u7406","\u30CD\u30C3\u30C8\u30AB\u30D5\u30A7","\u92AD\u6E6F","\u5B9A\u98DF","\u4E32\u30AB\u30C4","\u304A\u597D\u307F\u713C","\u3082\u3093\u3058\u3083","\u305F\u3053\u713C","\u30AF\u30EA\u30CB\u30C3\u30AF","\u6574\u9AA8\u9662","\u82F1\u4F1A\u8A71","\u4E0D\u52D5\u7523","\u91D1\u5238","\u643A\u5E2F","\u514D\u7A0E","\u9152","\u9EBB\u96C0","\u30D3\u30EA\u30E4\u30FC\u30C9","\u5360\u3044","\u3084\u304D\u3068\u308A","\u304A\u3067\u3093","\u56DE\u8EE2\u5BFF\u53F8","\u7ACB\u3061\u98F2\u307F","\u30E9\u30A6\u30F3\u30B8","\u30C0\u30FC\u30C4","\u30AB\u30D7\u30BB\u30EB","\u5927\u8846\u9152\u5834","\u7D14\u55AB\u8336","\u6D0B\u98DF","\u3068\u3093\u304B\u3064","\u3057\u3083\u3076\u3057\u3083\u3076","\u9244\u677F\u713C","\u30AF\u30EC\u30FC\u30D7","\u96FB\u5668","\u30AB\u30E1\u30E9","\u6642\u8A08","\u773C\u93E1","\u30D1\u30F3","\u5F01\u5F53","\u713C\u8089\u30AE\u30E3\u30F3\u30B0","\u5927\u58F2\u51FA\u3057","\u5929\u4E3C","\u6D77\u9BAE"],ec=["\u30AB\u30E9\u30AA\u30B1","\u5C45\u9152\u5C4B","\u30DB\u30C6\u30EB","\u30B2\u30FC\u30E0","\u30D1\u30C1\u30F3\u30B3","\u30B9\u30CA\u30C3\u30AF","\u30D0\u30FC","\u30E9\u30A6\u30F3\u30B8","\u713C\u8089","\u9EBB\u96C0","\u30C0\u30FC\u30C4","\u30AB\u30D7\u30BB\u30EB","\u6F2B\u753B","24\u6642\u9593","\u30E9\u30FC\u30E1\u30F3","\u6B4C\u5E83\u5834","\u5927\u8846\u9152\u5834","\u30AF\u30E9\u30D6"],Ra=["HOTEL","KARAOKE","BAR","GAME","SALE","OPEN","24H","TAX FREE","CAFE","RAMEN","CLUB","LIVE","DARTS","SUSHI","BEER","IZAKAYA","PARKING","DRUG","NEW","LOUNGE"],nc=["\u5C45\u9152\u5C4B","\u30AB\u30E9\u30AA\u30B1","\u713C\u8089","\u30D0\u30FC","\u30B9\u30CA\u30C3\u30AF","\u6B6F\u79D1","\u6574\u4F53","\u30CD\u30A4\u30EB","\u7F8E\u5BB9\u5BA4","\u82F1\u4F1A\u8A71","\u5B66\u7FD2\u587E","\u9EBB\u96C0","\u30AB\u30D5\u30A7","\u4E2D\u83EF","\u5BFF\u53F8","\u5360\u3044","\u30A8\u30B9\u30C6","\u30DE\u30C3\u30B5\u30FC\u30B8","\u30AF\u30EA\u30CB\u30C3\u30AF","\u30C0\u30FC\u30C4"],Ca=["\u65B0\u767A\u58F2","\u590F\u30D5\u30A7\u30B9","\u51AC\u306E\u65C5","\u5927\u7279\u4FA1","\u65B0\u4F5C\u6620\u753B","\u8FD1\u65E5\u516C\u958B","\u6771\u4EAC\u30E9\u30A4\u30D6","\u30DD\u30A4\u30F3\u30C810\u500D","\u672A\u6765\u3078","\u65B0\u611F\u899A","\u3046\u307E\u3044\uFF01","\u6E0B\u8C37\u9650\u5B9A","\u3064\u3044\u306B\u767B\u5834","\u8A71\u984C\u6CB8\u9A30","NEW SINGLE","LIVE TOUR","SUPER SALE","GAME ON","SUMMER","NEXT"],Ia=["KAZE","HIKARI","NOVA","SORA","MIRAI","RYU","Bloom","AQUA","ORBIT","TOKIO","YUME","KIRA","Lumen","NEKO","ZEPHYR"],yf=["\u9152","\u713C\u9CE5","\u304A\u3067\u3093","\u30E9\u30FC\u30E1\u30F3","\u796D","\u5C45\u9152\u5C4B","\u3084\u304D\u3068\u308A","\u4E32","\u98F2","\u5BFF\u53F8","\u5929","\u9152\u5834","\u8D64\u3061\u3087\u3046\u3061\u3093","\u3046\u307E\u3044"],Mf=["\u8001\u8217","\u7518\u5473\u51E6","\u854E\u9EA6","\u4EBA\u5F62\u713C","\u714E\u9905","\u5449\u670D","\u548C\u83D3\u5B50","\u5929\u9EA9\u7F85","\u9C3B","\u8C46\u8150","\u8336\u5C4B","\u96F7\u304A\u3053\u3057","\u63D0\u706F","\u5203\u7269","\u6247\u5B50"],ic=[{name:"SUN MART",jp:"\u30B5\u30F3\u30DE\u30FC\u30C8",stripes:["#e8412c","#f7b52c","#e8412c"],bg:"#ffffff",text:"#e8412c"},{name:"LUCKY 24",jp:"\u30E9\u30C3\u30AD\u30FC",stripes:["#3156c8","#ffffff","#3156c8"],bg:"#3156c8",text:"#ffffff"},{name:"MIDORI",jp:"\u307F\u3069\u308A\u30DE\u30FC\u30C8",stripes:["#16a05a","#7fd0f0","#16a05a"],bg:"#ffffff",text:"#16a05a"}],ed=["\u5927\u548C\u5546\u4E8B","\u6771\u90FD\u96FB\u5DE5","\u65E5\u672C\u672A\u6765","\u662D\u548C\u751F\u547D","\u5149\u30DB\u30FC\u30EB\u30C7\u30A3\u30F3\u30B0\u30B9","\u65B0\u6771\u4EAC\u9280\u884C","SORA HD","\u5BCC\u58EB\u6280\u7814","\u6771\u90A6\u91CD\u5DE5","NOVA","\u5E1D\u90FD\u5EFA\u8A2D","\u685C\u4FE1\u8A17"];var Pa=4096,La=4096,Ce='"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans CJK JP", "Noto Sans JP", "Meiryo", sans-serif',us='"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", "Noto Serif JP", serif',Ge='"Avenir Next Condensed", "Helvetica Neue", "Arial Narrow", Arial, sans-serif',sc=["#ff3b6b","#ff8a1f","#ffd21f","#3bff9a","#29d8ff","#4f7bff","#c44fff","#ff4fd8","#ffffff","#ff2a2a"],rc=["#ffffff","#fff6d0","#ffe14a","#d8262e","#1d4fbf","#0f8f4f","#1a1a1a","#f27a1a","#7a2ad8","#e8457a"],kt={},li={},bf=class{constructor(t,e){this.w=t,this.h=e,this.x=0,this.y=0,this.row=0}alloc(t,e){if(this.x+t>this.w&&(this.x=0,this.y+=this.row+2,this.row=0),this.y+e>this.h)return null;let n={x:this.x,y:this.y,w:t,h:e};return this.x+=t+2,this.row=Math.max(this.row,e),n}};function Se(s,t,e){let n={u0:(t.x+.5)/Pa,v0:1-(t.y+t.h-.5)/La,u1:(t.x+t.w-.5)/Pa,v1:1-(t.y+.5)/La,aspect:t.w/t.h,kind:s};return(kt[s]=kt[s]||[]).push(n),e&&(li[e]=n),n}function oi(s,t,e,n,i,r,a){let o=[...t],l=Math.min(i*1.08,r/o.length),c=Math.min(i,l/1.02);s.font=`bold ${c}px ${a}`,s.textAlign="center",s.textBaseline="middle";let h=l*o.length,f=n+(r-h)/2+l/2;for(let u of o)u==="\u30FC"||u==="\u301C"?(s.save(),s.translate(e,f),s.rotate(Math.PI/2),s.fillText(u,0,0),s.restore()):s.fillText(u,e,f),f+=l}function ce(s,t,e,n,i,r,a,o="bold"){s.font=`${o} ${i}px ${a}`,s.textAlign="center",s.textBaseline="middle";let l=s.measureText(t).width;l>r?(s.save(),s.translate(e,n),s.scale(r/l,1),s.fillText(t,0,0),s.restore()):s.fillText(t,e,n)}function ac(s,t,e,n,i,r){s.beginPath(),s.moveTo(t+r,e),s.arcTo(t+n,e,t+n,e+i,r),s.arcTo(t+n,e+i,t,e+i,r),s.arcTo(t,e+i,t,e,r),s.arcTo(t,e,t+n,e,r),s.closePath()}async function nd(s,t){let e=document.createElement("canvas");e.width=Pa,e.height=La;let n=e.getContext("2d");n.fillStyle="#000",n.fillRect(0,0,Pa,La);let i=new bf(Pa,La),r=new $t(4242),a=.7,o=(f,u,d=a)=>{let p=i.alloc(Math.ceil(f*d),Math.ceil(u*d));if(!p)throw new Error("sign atlas full");return n.save(),n.translate(p.x,p.y),n.scale(d,d),p},l=async f=>{t&&t(f),await new Promise(u=>setTimeout(u,0))};for(let f=0;f<72;f++){let p=o(96,448),g=f%3,x=f%2?r.pick(ec):r.pick(vf);if(g===0){n.fillStyle="#0b0b10",n.fillRect(0,0,96,448);let m=r.pick(sc);n.strokeStyle=m,n.lineWidth=5,n.shadowColor=m,n.shadowBlur=14,ac(n,8,8,80,432,10),n.stroke(),n.fillStyle=r.pick(sc),n.shadowColor=n.fillStyle,oi(n,x,96/2,20,70,408,Ce)}else if(g===1){let m=r.pick(rc);n.fillStyle=m,n.fillRect(0,0,96,448),n.fillStyle=m==="#ffffff"||m==="#fff6d0"||m==="#ffe14a"?r.pick(["#d8262e","#1d4fbf","#111","#0f8f4f"]):"#ffffff",oi(n,x,96/2,14,74,420,Ce),n.strokeStyle="rgba(0,0,0,0.35)",n.lineWidth=6,n.strokeRect(3,3,90,442)}else{let m=r.pick(sc),_=r.pick(rc),v=n.createLinearGradient(0,0,0,448);v.addColorStop(0,m),v.addColorStop(1,_),n.fillStyle=v,n.fillRect(0,0,96,448),n.fillStyle="#fff",n.strokeStyle="#000",n.lineWidth=3,oi(n,x,96/2,10,70,378,Ce),n.fillStyle="#111",n.fillRect(0,392,96,56),n.fillStyle="#fff",ce(n,r.pick(Ra),96/2,420,26,86,Ge)}n.restore(),Se("vsign",p)}await l(.15);for(let f=0;f<90;f++){let p=o(384,96),g=r.pick(rc),x=!(g==="#ffffff"||g==="#fff6d0"||g==="#ffe14a");n.fillStyle=g,n.fillRect(0,0,384,96),r.chance(.3)&&(n.fillStyle=r.pick(sc),n.fillRect(0,82,384,14)),n.fillStyle=x?"#ffffff":r.pick(["#d8262e","#1d4fbf","#111","#0f8f4f","#e05a00"]);let m=r.pick(vf),_=r.chance(.4);ce(n,m,_?384*.42:384/2,96/2-(_?0:2),64,_?384*.7:354,Ce),_&&(n.font=`bold 26px ${Ge}`,ce(n,r.pick(Ra),384*.86,96/2,26,384*.24,Ge)),n.restore(),Se("hsign",p)}await l(.3);for(let f=0;f<40;f++){let p=o(128,448);n.fillStyle="#202024",n.fillRect(0,0,128,448);let g=7;for(let x=0;x<g;x++){let m=x*(448/g);n.fillStyle=r.pick(rc.concat(["#ffffff","#ffffff"])),n.fillRect(4,m+3,120,448/g-6);let _=n.fillStyle;n.fillStyle=["#ffffff","#fff6d0","#ffe14a"].includes(_)?"#111":"#fff",ce(n,`${g+1-x}F`,20,m+448/g/2,20,30,Ge),ce(n,r.pick(nc),76,m+448/g/2,28,84,Ce)}n.restore(),Se("tenant",p)}for(let f=0;f<40;f++){let p=o(512,256),g=r.pick(["#ff3b6b","#2a6bff","#00b894","#ffb400","#8e44ff","#111","#e84118","#0fb9b1","#ffffff"]),x=r.pick(["#ffd32a","#ff9ff3","#48dbfb","#1e272e","#ffffff","#5f27cd","#ff6b6b"]),m=n.createLinearGradient(0,0,512,256);m.addColorStop(0,g),m.addColorStop(1,x),n.fillStyle=m,n.fillRect(0,0,512,256);for(let _=0;_<4;_++)n.globalAlpha=.25+r.next()*.3,n.fillStyle=r.pick(["#fff","#000","#ffd32a","#ff3b6b"]),n.beginPath(),n.arc(r.range(0,512),r.range(0,256),r.range(30,140),0,7),n.fill();if(n.globalAlpha=1,r.chance(.5)){n.fillStyle="rgba(20,20,30,0.85)";let _=r.range(512*.6,512*.85);n.beginPath(),n.arc(_,80,38,0,7),n.fill(),n.beginPath(),n.moveTo(_-70,256),n.quadraticCurveTo(_,90,_+70,256),n.fill()}n.fillStyle="#fff",n.shadowColor="rgba(0,0,0,0.5)",n.shadowBlur=8,ce(n,r.pick(Ca),512*.36,256*.42,72,512*.62,Ce),n.shadowBlur=0,n.fillStyle=r.pick(["#fff","#111","#ffd32a"]),ce(n,r.pick(Ia),512*.3,256*.78,40,512*.5,Ge,"800"),n.restore(),Se("billboard",p)}await l(.5);for(let f=0;f<24;f++){let p=o(192,160),x=f%4!==3?f%5===0?"#f0f0e8":"#e0261e":"#f5ecd0",m=n.createLinearGradient(0,0,0,160);m.addColorStop(0,"#1a1a1a"),m.addColorStop(.1,x),m.addColorStop(.9,x),m.addColorStop(1,"#1a1a1a"),n.fillStyle=m,n.fillRect(0,0,192,160),n.globalAlpha=.18,n.fillStyle="#000";for(let v=18;v<146;v+=9)n.fillRect(0,v,192,2);n.globalAlpha=1,n.fillStyle=x==="#e0261e"?"#111":"#c81e1e";let _=yf[f%yf.length];[..._].length<=2?(oi(n,_,192/4,20,58,120,us),oi(n,_,576/4,20,58,120,us)):oi(n,_,192/2,16,40,128,us),n.restore(),Se("lantern",p)}for(let f=0;f<4;f++){let p=o(128,128),g=n.createLinearGradient(0,0,0,128);g.addColorStop(0,"#7a2a40"),g.addColorStop(.15,"#ffc2d4"),g.addColorStop(.85,"#ffb0c8"),g.addColorStop(1,"#7a2a40"),n.fillStyle=g,n.fillRect(0,0,128,128),n.fillStyle="#d0406a";for(let x=0;x<5;x++)n.beginPath(),n.arc(20+x*22,64+Math.sin(x)*20,7,0,7),n.fill();n.restore(),Se("bonbori",p)}for(let f=0;f<16;f++){let p=o(256,128),g=r.pick(["#1d2d5c","#7a1a1a","#202020","#5a3a12","#2c4a2a","#f0eadc"]);n.fillStyle=g,n.fillRect(0,0,256,128),n.fillStyle=g==="#f0eadc"?"#7a1a1a":"#f2ede0";let x=r.pick(["\u30E9\u30FC\u30E1\u30F3","\u3046\u3069\u3093","\u305D\u3070","\u5BFF\u53F8","\u5929\u3077\u3089","\u3084\u304D\u3068\u308A","\u304A\u3067\u3093","\u9152","\u7518\u5473","\u5B9A\u98DF","\u6E6F","\u5C45\u9152\u5C4B"]);ce(n,x,256/2,128*.55,56,226,us),n.fillStyle="#000";for(let m=1;m<4;m++)n.fillRect(256*m/4-2,26,4,102);n.restore(),Se("noren",p)}for(let f=0;f<24;f++){let p=o(64,256),g=r.pick(["#e8262e","#1d4fbf","#ffd21f","#0f8f4f","#ffffff","#f27a1a","#ff4fa3"]);n.fillStyle=g,n.fillRect(0,0,64,256),n.fillStyle=g==="#ffffff"||g==="#ffd21f"?"#d8262e":"#ffffff",oi(n,r.pick(["\u55B6\u696D\u4E2D","\u30E9\u30FC\u30E1\u30F3","\u5927\u7279\u4FA1","\u713C\u8089","\u65B0\u767A\u58F2","\u751F\u30D3\u30FC\u30EB","\u30E9\u30F3\u30C1","\u796D","\u30BB\u30FC\u30EB","\u305F\u3053\u713C"]),64/2,10,40,236,Ce),n.restore(),Se("nobori",p)}await l(.65);for(let f of ic){let p=o(768,96);n.fillStyle="#ffffff",n.fillRect(0,0,768,96);let g=96/6;f.stripes.forEach((x,m)=>{n.fillStyle=x,n.fillRect(0,96-g*(3-m),768,g)}),n.fillStyle=f.bg,n.fillRect(0,0,260,96-g*3),n.fillStyle=f.text,ce(n,f.name,130,(96-g*3)/2,40,240,Ge,"900"),n.fillStyle="#333",ce(n,f.jp,500,(96-g*3)/2,34,400,Ce),n.restore(),Se("konbini",p,"konbini_"+f.name)}for(let f of Aa){let p=o(512,128);n.fillStyle="#f8f8f6",n.fillRect(0,0,512,128),n.fillStyle="#2e9a3a",n.fillRect(0,102,512,10),n.fillStyle="#111",ce(n,f.jp,512/2,46,64,452,Ce),ce(n,f.name,512/2,98,26,452,Ge,"600"),n.restore(),Se("station",p,"station_"+f.id)}for(let f of Aa){let p=o(512,112);n.fillStyle="#163a24",n.fillRect(0,0,512,112),n.fillStyle="#3fbf5f",n.fillRect(0,0,18,112),n.fillStyle="#fff",ce(n,f.jp+"\u99C5",512/2+6,46,60,442,Ce),ce(n,f.name.toUpperCase()+" STA.",512/2+6,92,22,442,Ge,"700"),n.restore(),Se("stationbig",p,"stationbig_"+f.id)}for(let f=0;f<8;f++){let p=o(128,256),g=r.pick(["#d8262e","#1d5fbf","#f2f2f2","#18a050","#202020","#f2a01a"]);n.fillStyle=g,n.fillRect(0,0,128,256),n.fillStyle="#eef6ff",n.fillRect(8,10,112,150);for(let x=0;x<4;x++)for(let m=0;m<7;m++)n.fillStyle=r.pick(["#d8262e","#2a6bff","#ffd21f","#00a86b","#8a5a2a","#ffffff","#ff7aa8","#202020"]),n.fillRect(12+m*15,18+x*36,11,24),n.fillStyle="#4a4a4a",n.fillRect(12+m*15,44+x*36,11,3);n.fillStyle="#222",n.fillRect(14,172,100,30),n.fillStyle="#ffcf3a",n.fillRect(88,178,16,18),n.fillStyle="#111",n.fillRect(18,214,92,32),n.restore(),Se("vending",p)}let c=[f=>{f.fillStyle="#d0201e",f.beginPath(),f.moveTo(8,10),f.lineTo(120,10),f.lineTo(64,116),f.closePath(),f.fill(),f.fillStyle="#fff",f.font=`bold 26px ${Ce}`,f.textAlign="center",f.fillText("\u6B62\u307E\u308C",64,48)},f=>{f.fillStyle="#d0201e",f.beginPath(),f.arc(64,64,58,0,7),f.fill(),f.fillStyle="#fff",f.fillRect(20,54,88,20)},f=>{f.fillStyle="#fff",f.beginPath(),f.arc(64,64,58,0,7),f.fill(),f.strokeStyle="#d0201e",f.lineWidth=12,f.stroke(),f.fillStyle="#1d3fbf",f.font=`bold 56px ${Ge}`,f.textAlign="center",f.textBaseline="middle",f.fillText(r.pick(["30","40","50","20"]),64,66)},f=>{f.fillStyle="#1d4fbf",f.beginPath(),f.arc(64,64,58,0,7),f.fill(),f.fillStyle="#fff",f.beginPath(),f.moveTo(64,20),f.lineTo(92,60),f.lineTo(72,60),f.lineTo(72,106),f.lineTo(56,106),f.lineTo(56,60),f.lineTo(36,60),f.closePath(),f.fill()},f=>{f.fillStyle="#1d4fbf",f.fillRect(6,6,116,116),f.fillStyle="#fff",f.beginPath(),f.moveTo(20,110),f.lineTo(64,18),f.lineTo(108,110),f.closePath(),f.fill(),f.fillStyle="#1d4fbf",f.fillRect(40,70,48,10)},f=>{f.fillStyle="#ffd21f",f.beginPath(),f.moveTo(64,4),f.lineTo(124,64),f.lineTo(64,124),f.lineTo(4,64),f.closePath(),f.fill(),f.fillStyle="#111",f.font=`bold 40px ${Ge}`,f.textAlign="center",f.textBaseline="middle",f.fillText("!",64,66)}];for(let f of c){let u=o(128,128);n.clearRect(0,0,128,128),f(n),n.restore(),Se("roadsign",u)}for(let f of["\u6B62\u307E\u308C","\u5F90\u884C","\u30B9\u30AF\u30FC\u30EB\u30BE\u30FC\u30F3","\u901A\u5B66\u8DEF","\u30D0\u30B9","\u30BF\u30AF\u30B7\u30FC"]){let p=o(128,384);n.clearRect(0,0,128,384),n.fillStyle=f==="\u30B9\u30AF\u30FC\u30EB\u30BE\u30FC\u30F3"||f==="\u901A\u5B66\u8DEF"?"#f6d23a":"#f2f2ee",n.save(),n.scale(1,1),oi(n,f,128/2,8,110,368,Ce),n.restore(),n.restore(),Se("roadtext",p,"roadtext_"+f)}for(let f=0;f<20;f++){let p=o(320,96);n.fillStyle=r.pick(["#3a2414","#5a3a1e","#2a1a10","#e8dcc0"]),n.fillRect(0,0,320,96),n.strokeStyle="#c9a050",n.lineWidth=4,n.strokeRect(6,6,308,84),n.fillStyle=n.fillStyle==="#e8dcc0"?"#2a1a10":r.pick(["#f2e6c8","#e8c060"]),ce(n,Mf[f%Mf.length],320/2,96/2+2,60,280,us),n.restore(),Se("kanban",p)}for(let f of ed){let p=o(512,96);n.fillStyle="#0d0f14",n.fillRect(0,0,512,96),n.fillStyle=r.pick(["#ffffff","#ff3b3b","#3bb0ff","#ffd23b"]),ce(n,f,512/2,96/2,70,492,Ce),n.restore(),Se("company",p)}for(let f of["\u4E00\u756A\u8857","\u3055\u304F\u3089\u901A\u308A","\u30BB\u30F3\u30C8\u30E9\u30EB\u30ED\u30FC\u30C9","\u30B4\u30FC\u30EB\u30C7\u30F3\u8857","\u601D\u3044\u51FA\u6A2A\u4E01","\u4EF2\u898B\u4E16","\u30BB\u30F3\u30BF\u30FC\u8857","\u4E2D\u592E\u901A\u308A"]){let p=o(640,112);n.fillStyle="#120808",n.fillRect(0,0,640,112),n.strokeStyle="#ff2a2a",n.lineWidth=6,n.shadowColor="#ff2a2a",n.shadowBlur=12,n.strokeRect(10,10,620,92),n.fillStyle="#ff3a3a",ce(n,f,640/2,112/2+4,72,580,Ce),n.restore(),Se("gate",p,"gate_"+f)}for(let f of tc){let p=o(256,96);n.fillStyle="#1b3a6b",n.fillRect(0,0,256,96),n.fillStyle="#fff",ce(n,f.jp,256/2,38,44,236,Ce),ce(n,f.name,256/2,78,20,236,Ge,"600"),n.restore(),Se("plaque",p,"plaque_"+f.id)}for(let f=0;f<30;f++){let p=o(96,128),g=r.pick(["#ffd21f","#ff3b6b","#29d8ff","#ffffff","#3bff9a","#ff8a1f"]);n.fillStyle=g,n.fillRect(0,0,96,128),n.fillStyle="#111",ce(n,r.pick(Ca),96/2,30,22,86,Ce),n.fillStyle=r.pick(["#111","#d8262e","#1d4fbf"]),n.fillRect(10,50,76,50),n.fillStyle="#fff",ce(n,r.pick(Ia),96/2,75,20,72,Ge,"800"),n.restore(),Se("poster",p)}{let f=o(128,128);n.fillStyle="#20242a",n.fillRect(0,0,128,128),n.fillStyle="#f4f0e4",n.beginPath(),n.arc(64,64,58,0,7),n.fill(),n.fillStyle="#222";for(let u=0;u<12;u++){let d=u/12*Math.PI*2;n.fillRect(64+Math.sin(d)*48-2,64-Math.cos(d)*48-4,4,8)}n.restore(),Se("clock",f)}{let f=o(128,128);n.fillStyle="#1d4fbf",n.fillRect(0,0,128,128),n.fillStyle="#fff",n.font=`900 100px ${Ge}`,n.textAlign="center",n.textBaseline="middle",n.fillText("P",64,70),n.restore(),Se("parking",f);let u=o(256,128);n.fillStyle="#ffd21f",n.fillRect(0,0,256,128),n.fillStyle="#111",ce(n,"\u7A7A",50,64,80,80,Ce),ce(n,"24\u6642\u9593 \xA5300",160,64,34,170,Ce),n.restore(),Se("coinparking",u);let d=o(128,128);n.fillStyle="#d0201e",n.fillRect(0,0,128,128),n.fillStyle="#fff",ce(n,"\u3012",64,64,90,100,Ce),n.restore(),Se("post",d);let p=o(256,96);n.fillStyle="#f4f4f4",n.fillRect(0,0,256,96),n.fillStyle="#1d3f9f",ce(n,"\u4EA4\u756A",128,40,50,200,Ce),ce(n,"KOBAN",128,80,22,200,Ge,"700"),n.restore(),Se("koban",p);let g=o(192,64);n.fillStyle="#ffd21f",n.fillRect(0,0,192,64),n.fillStyle="#111",ce(n,"TAXI",96,34,44,170,Ge,"900"),n.restore(),Se("taxi",g)}{let f=o(64,64,1);n.fillStyle="#050505",n.fillRect(0,0,64,64),n.restore(),Se("screenbase",f)}for(let f of["\u795E\u793E","\u7A32\u8377","\u516B\u5E61\u5BAE","\u5929\u6E80\u5BAE","\u5BFA"]){let u=o(96,256);n.fillStyle="#1b1b1b",n.fillRect(0,0,96,256),n.strokeStyle="#c9a050",n.lineWidth=5,n.strokeRect(6,6,84,244),n.fillStyle="#e8c868",oi(n,f,48,16,60,224,us),n.restore(),Se("shrineplaque",u)}await l(.9);let h=new Es(e);return h.colorSpace=Ue,h.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),h.generateMipmaps=!0,h.minFilter=vn,h.needsUpdate=!0,t&&t(1),{texture:h,canvas:e}}var Ds=2048,oc={},Sf=class{constructor(){this.x=0,this.y=0,this.row=0}alloc(t,e){if(this.x+t>Ds&&(this.x=0,this.y+=this.row+4,this.row=0),this.y+e>Ds)return null;let n={x:this.x,y:this.y,w:t,h:e};return this.x+=t+4,this.row=Math.max(this.row,e),n}},$_=["\u99D0\u8F2A\u7981\u6B62","\u7ACB\u5165\u7981\u6B62","\u30B4\u30DF\u6368\u3066\u7981\u6B62","\u6CE8\u610F","\u5DE5\u4E8B\u4E2D","\u79C1\u6709\u5730","\u95A2\u4FC2\u8005\u4EE5\u5916","\u5371\u967A","\u52DF\u96C6\u4E2D","\u30C6\u30CA\u30F3\u30C8\u52DF\u96C6","\u7A7A\u5BA4\u3042\u308A","\u9632\u72AF\u30AB\u30E1\u30E9\u4F5C\u52D5\u4E2D","\u304A\u77E5\u3089\u305B","\u8FF7\u3044\u732B","\u753A\u5185\u4F1A","\u590F\u796D\u308A","\u9632\u707D\u8A13\u7DF4","\u7C97\u5927\u3054\u307F"],id=["KAZE","RYO","ZEN","NEO","SKY","OZ","KRUSH","TKY","MOMO","JUN","RISE","WAVE","DUST","KOI","FUJI","ONI","HEX","YO!"];function sd(s){let t=document.createElement("canvas");t.width=t.height=Ds;let e=t.getContext("2d"),n=new Sf,i=new $t(4242),r=(c,h,f,u)=>{let d=n.alloc(h,f);d&&(e.save(),e.beginPath(),e.rect(d.x,d.y,d.w,d.h),e.clip(),e.translate(d.x,d.y),u(e,h,f,i),e.restore(),(oc[c]=oc[c]||[]).push({u0:(d.x+1)/Ds,v0:1-(d.y+d.h-1)/Ds,u1:(d.x+d.w-1)/Ds,v1:1-(d.y+1)/Ds,aspect:h/f}))},a=(c,h,f,u,d)=>{let p=e.createRadialGradient(c,h,0,c,h,f);p.addColorStop(0,`rgba(${u},${d})`),p.addColorStop(1,`rgba(${u},0)`),e.fillStyle=p,e.beginPath(),e.arc(c,h,f,0,7),e.fill()};for(let c=0;c<6;c++)r("streak",96,384,(h,f,u,d)=>{for(let g=0;g<14;g++){let x=d.range(4,f-8),m=d.range(2,9),_=d.range(u*.3,u),v=h.createLinearGradient(0,0,0,_),y=d.range(.25,.6);v.addColorStop(0,`rgba(60,52,44,${y})`),v.addColorStop(1,"rgba(60,52,44,0)"),h.fillStyle=v,h.fillRect(x,0,m,_)}let p=h.createLinearGradient(0,0,0,30);p.addColorStop(0,"rgba(50,44,38,0.6)"),p.addColorStop(1,"rgba(50,44,38,0)"),h.fillStyle=p,h.fillRect(0,0,f,30)});for(let c=0;c<4;c++)r("rust",64,256,(h,f,u,d)=>{for(let p=0;p<6;p++){let g=d.range(8,f-14),x=d.range(3,10),m=d.range(u*.4,u),_=h.createLinearGradient(0,0,0,m);_.addColorStop(0,"rgba(140,70,25,0.75)"),_.addColorStop(1,"rgba(150,80,30,0)"),h.fillStyle=_,h.fillRect(g,0,x,m)}});for(let c=0;c<6;c++)r("stain",256,256,(h,f,u,d)=>{for(let p=0;p<18;p++)a(d.range(50,206),d.range(50,206),d.range(20,90),d.pick(["70,64,56","80,74,60","60,60,58"]),d.range(.15,.4));h.strokeStyle="rgba(60,50,40,0.25)",h.lineWidth=2,h.beginPath(),h.ellipse(128,128,d.range(70,110),d.range(60,100),d.next(),0,7),h.stroke()});for(let c=0;c<4;c++)r("moss",384,160,(h,f,u,d)=>{for(let p=0;p<120;p++){let g=u-Math.pow(d.next(),1.8)*u;a(d.range(0,f),g,d.range(6,26),d.pick(["54,82,40","70,92,46","44,64,34","84,96,52"]),d.range(.25,.6))}});for(let c=0;c<3;c++)r("base",512,96,(h,f,u,d)=>{let p=h.createLinearGradient(0,u,0,0);p.addColorStop(0,"rgba(48,44,38,0.75)"),p.addColorStop(.5,"rgba(60,54,46,0.3)"),p.addColorStop(1,"rgba(60,54,46,0)"),h.fillStyle=p,h.fillRect(0,0,f,u);for(let g=0;g<200;g++)h.fillStyle=`rgba(40,36,30,${d.range(.1,.4)})`,h.fillRect(d.range(0,f),u-Math.pow(d.next(),2)*u,d.range(1,4),d.range(1,4))});for(let c=0;c<6;c++)r("crack",256,256,(h,f,u,d)=>{h.strokeStyle="rgba(30,28,26,0.85)";let p=(g,x,m,_,v,y)=>{h.lineWidth=v,h.beginPath(),h.moveTo(g,x);for(let b=0;b<6;b++)m+=d.range(-.6,.6),g+=Math.cos(m)*_/6,x+=Math.sin(m)*_/6,h.lineTo(g,x);if(h.stroke(),y>0)for(let b=0;b<2;b++)d.chance(.6)&&p(g,x,m+d.range(-1,1),_*.6,v*.6,y-1)};p(d.range(20,60),d.range(20,236),d.range(-.4,.4),160,2.5,3)});for(let c=0;c<4;c++)r("oil",256,256,(h,f,u,d)=>{for(let p=0;p<10;p++)a(128+d.range(-50,50),128+d.range(-50,50),d.range(20,80),"30,30,34",d.range(.25,.55))});for(let c=0;c<3;c++)r("tire",512,128,(h,f,u,d)=>{h.strokeStyle="rgba(30,30,30,0.45)";for(let p=0;p<2;p++)h.lineWidth=d.range(12,20),h.beginPath(),h.moveTo(0,30+p*60+d.range(-10,10)),h.bezierCurveTo(170,d.range(10,120),340,d.range(10,120),512,30+p*60+d.range(-10,10)),h.stroke()});for(let c=0;c<4;c++)r("apatch",384,256,(h,f,u,d)=>{h.fillStyle=`rgba(52,52,56,${d.range(.35,.6)})`,h.beginPath(),h.moveTo(d.range(10,40),d.range(10,40)),h.lineTo(f-d.range(10,40),d.range(10,40)),h.lineTo(f-d.range(10,40),u-d.range(10,40)),h.lineTo(d.range(10,40),u-d.range(10,40)),h.closePath(),h.fill(),h.strokeStyle="rgba(25,25,28,0.7)",h.lineWidth=5,h.stroke()});for(let c=0;c<2;c++)r("gum",256,256,(h,f,u,d)=>{for(let p=0;p<40;p++)a(d.range(10,246),d.range(10,246),d.range(3,8),"40,40,40",d.range(.3,.6))});r("puddle",256,256,(c,h,f,u)=>{for(let d=0;d<8;d++)a(128+u.range(-40,40),128+u.range(-40,40),u.range(40,90),"40,44,50",.35)});for(let c=0;c<8;c++)r("manhole",256,256,(h,f,u,d)=>{let p=c>=5;if(h.fillStyle="#3a3836",h.beginPath(),h.arc(128,128,124,0,7),h.fill(),h.strokeStyle="#5a5652",h.lineWidth=8,h.beginPath(),h.arc(128,128,116,0,7),h.stroke(),p){h.fillStyle=d.pick(["#3a6a9a","#4a8a5a","#9a5a7a"]),h.beginPath(),h.arc(128,128,104,0,7),h.fill();for(let g=0;g<5;g++){let x=g/5*6.283;h.fillStyle=d.pick(["#f0a8c0","#f4d24a","#f2f0e8"]),h.beginPath(),h.ellipse(128+Math.cos(x)*40,128+Math.sin(x)*40,34,20,x,0,7),h.fill()}h.fillStyle="#f4d24a",h.beginPath(),h.arc(128,128,18,0,7),h.fill(),h.strokeStyle="#2a2826",h.lineWidth=4,h.beginPath(),h.arc(128,128,104,0,7),h.stroke()}else{let g=c%3;if(h.strokeStyle="#55524e",h.lineWidth=6,g===0)for(let x=0;x<6;x++)h.beginPath(),h.arc(128,128,20+x*16,0,7),h.stroke();else if(g===1)for(let x=-110;x<=110;x+=22)h.beginPath(),h.moveTo(128+x,20),h.lineTo(128+x,236),h.stroke(),h.beginPath(),h.moveTo(20,128+x),h.lineTo(236,128+x),h.stroke();else for(let x=0;x<12;x++)h.beginPath(),h.moveTo(128,128),h.lineTo(128+Math.cos(x/12*6.283)*110,128+Math.sin(x/12*6.283)*110),h.stroke();h.fillStyle="#2a2826",h.beginPath(),h.arc(128,128,22,0,7),h.fill(),h.fillStyle="#6a6660",ce(h,d.pick(["\u4E0B\u6C34","\u6C5A\u6C34","\u96E8\u6C34","\u6771\u4EAC\u90FD","\u6D88\u706B\u6813","\u30AC\u30B9"]),128,128,22,40,Ce)}});for(let c=0;c<2;c++)r("drain",256,96,(h,f,u)=>{h.fillStyle="#4a4846",ac(h,0,0,f,u,6),h.fill(),h.fillStyle="#141414";for(let d=14;d<f-10;d+=16)h.fillRect(d,12,8,u-24)});for(let c=0;c<4;c++)r("hatch",128,128,(h,f,u,d)=>{let p=["#6a6662","#3a6aa8","#c8a020","#5a5652"][c];h.fillStyle="#4a4846",h.fillRect(0,0,f,u),h.fillStyle=p,h.fillRect(8,8,f-16,u-16),h.strokeStyle="rgba(0,0,0,0.4)",h.lineWidth=3;for(let g=20;g<f-16;g+=14)h.beginPath(),h.moveTo(g,14),h.lineTo(g,u-14),h.stroke();h.fillStyle="#f0f0f0",ce(h,["\u4ED5\u5207\u5F01","\u91CF\u6C34\u5668","\u30AC\u30B9","\u70B9\u691C\u53E3"][c],64,64,24,100,Ce)});let o=(c,h,f,u,d,p,g)=>{c.save(),c.translate(h,f),c.rotate(d),c.fillStyle=p,c.beginPath(),g==="ginkgo"?(c.moveTo(0,0),c.arc(0,0,u,-2.4,-.7),c.closePath()):c.ellipse(0,0,u,u*.45,0,0,7),c.fill(),c.restore()};for(let c=0;c<4;c++)r("leaves",256,256,(h,f,u,d)=>{let p=c===0?"ginkgo":"leaf",g=c===0?["#e8c030","#f0d040","#d8a820"]:c===1?["#8a5a2a","#a06a30","#6a4a2a"]:c===2?["#c84a2a","#e07030","#a83a20"]:["#5a7a3a","#8a7a3a","#6a5a30"];for(let x=0;x<40;x++)o(h,d.range(10,246),d.range(10,246),d.range(7,13),d.next()*6.3,d.pick(g),p)});r("petals",256,256,(c,h,f,u)=>{for(let d=0;d<90;d++)o(c,u.range(6,250),u.range(6,250),u.range(3,6),u.next()*6.3,u.pick(["#f8c8d8","#f4b0c8","#fff0f4"]),"leaf")});for(let c=0;c<6;c++)r("litter",128,128,(h,f,u,d)=>{let p=c;if(p===0){h.fillStyle="#ecebe6",h.beginPath();for(let g=0;g<9;g++){let x=d.range(25,45);h.lineTo(64+Math.cos(g/9*6.28)*x,64+Math.sin(g/9*6.28)*x)}h.fill(),h.strokeStyle="rgba(0,0,0,0.15)",h.stroke()}else if(p===1){h.save(),h.translate(64,64),h.rotate(d.next()*3),h.fillStyle=d.pick(["#ffd84a","#ff6a8a","#6ac8ff"]),h.fillRect(-36,-26,72,52),h.fillStyle="#222";for(let g=0;g<4;g++)h.fillRect(-28,-18+g*11,d.range(30,56),4);h.restore()}else if(p===2)h.save(),h.translate(64,64),h.rotate(d.next()*3),h.fillStyle=d.pick(["#c82828","#c8c8cc","#2a6ac8"]),h.fillRect(-30,-12,60,24),h.fillStyle="#e0e0e0",h.fillRect(-30,-12,8,24),h.restore();else if(p===3)for(let g=0;g<7;g++)h.save(),h.translate(d.range(20,108),d.range(20,108)),h.rotate(d.next()*6),h.fillStyle="#f0ece0",h.fillRect(-10,-2.5,15,5),h.fillStyle="#d88a40",h.fillRect(5,-2.5,6,5),h.restore();else if(p===4)h.save(),h.translate(64,64),h.rotate(d.next()*3),h.fillStyle="#a07850",h.fillRect(-50,-36,100,72),h.strokeStyle="#7a5838",h.lineWidth=3,h.strokeRect(-50,-36,100,72),h.beginPath(),h.moveTo(-50,0),h.lineTo(50,0),h.stroke(),h.restore();else for(let g=0;g<5;g++)h.fillStyle=d.pick(["#c0c0c0","#e0c040","#d04040"]),h.beginPath(),h.arc(d.range(20,108),d.range(20,108),6,0,7),h.fill()});for(let c=0;c<18;c++)r("poster",192,272,(h,f,u,d)=>{let p=d.pick(["#f4e04a","#e83a4a","#2a5ad8","#1a1a1a","#f4f0e8","#ff8a2a","#3ab87a","#c84ad8","#f0a8c0"]);h.fillStyle=p,h.fillRect(0,0,f,u);let g=p==="#f4f0e8"||p==="#f4e04a"||p==="#f0a8c0"?"#1a1a1a":"#ffffff",x=c%4;if(x===0)h.fillStyle=d.pick(["#ffffff","#1a1a1a","#ff3a5a","#2ad1ff"]),h.beginPath(),h.arc(f/2,u*.42,f*.32,0,7),h.fill();else if(x===1)for(let m=0;m<6;m++)h.fillStyle=d.pick(["#ff3a5a","#ffd84a","#2ad1ff","#ffffff","#1a1a1a"]),h.fillRect(d.range(0,f-60),d.range(30,u-120),d.range(30,90),d.range(20,80));else if(x===2)h.fillStyle=g,oi(h,d.pick(ec.concat(nc)),f*.3,20,52,u-90,us);else{let m=h.createLinearGradient(0,0,0,u);m.addColorStop(0,d.pick(["#ff4a8a","#4a8aff","#8a4aff"])),m.addColorStop(1,"#1a1030"),h.fillStyle=m,h.fillRect(0,0,f,u*.7),h.fillStyle="rgba(0,0,0,0.6)",h.beginPath(),h.ellipse(f/2,u*.55,40,70,0,0,7),h.fill(),h.beginPath(),h.arc(f/2,u*.3,26,0,7),h.fill()}if(h.fillStyle=g,ce(h,d.pick(Ca),f/2,u-58,30,f-20,Ce),h.font=`800 18px ${Ge}`,ce(h,d.pick(Ia)+" "+d.pick(Ra),f/2,u-24,18,f-24,Ge,"800"),d.chance(.4)){h.globalCompositeOperation="destination-out",h.beginPath();let m=d.chance(.5)?0:f;h.moveTo(m,u);for(let _=0;_<8;_++)h.lineTo(m+(m?-1:1)*d.range(10,90),u-_*d.range(6,14));h.lineTo(m,u-110),h.fill(),h.globalCompositeOperation="source-over"}d.chance(.5)&&(h.fillStyle="rgba(255,255,240,0.35)",h.fillRect(0,0,f,u))});for(let c=0;c<16;c++)r("sticker",96,96,(h,f,u,d)=>{let p=d.pick(["#ff3a5a","#ffd84a","#2ad1ff","#ffffff","#1a1a1a","#3ab87a","#ff8a2a","#c84ad8"]),g=p==="#ffffff"||p==="#ffd84a"?"#1a1a1a":"#ffffff";if(h.fillStyle=p,c%3===0)h.beginPath(),h.arc(48,48,44,0,7),h.fill();else if(c%3===1)ac(h,4,18,88,60,10),h.fill();else{h.beginPath();for(let x=0;x<10;x++){let m=x%2?22:46;h.lineTo(48+Math.cos(x/10*6.283)*m,48+Math.sin(x/10*6.283)*m)}h.fill()}h.fillStyle=g,ce(h,d.pick(id.concat(["ROCK","LIVE","SK8","PUNK","JAZZ","DJ","\u2605","\u97F3"])),48,50,26,76,Ge,"900")});for(let c=0;c<10;c++)r("graffiti",512,192,(h,f,u,d)=>{let p=d.pick(id),g=d.pick(["#ff3a8a","#3ad1ff","#ffd83a","#7aff5a","#ff7a2a","#c86aff","#f0f0f0"]),x=d.pick(["#1a1a1a","#ffffff","#2a2a6a"]);h.save(),h.translate(f/2,u/2+10),h.rotate(d.range(-.12,.12)),h.font=`900 ${Math.min(150,900/p.length)}px ${Ge}`,h.textAlign="center",h.textBaseline="middle",h.lineJoin="round",h.lineWidth=22,h.strokeStyle=x,h.strokeText(p,0,0),h.fillStyle=g,h.fillText(p,0,0),h.lineWidth=4,h.strokeStyle="rgba(255,255,255,0.5)",h.strokeText(p,-3,-4),h.restore(),h.fillStyle=g;for(let m=0;m<6;m++){let _=d.range(80,f-80);h.fillRect(_,u*.7,3,d.range(10,50))}c%3===0&&(h.fillStyle=d.pick(["#b8b4aa","#a8a49a","#c4c0b4"]),h.fillRect(d.range(0,f*.4),d.range(0,u*.3),d.range(f*.3,f*.6),d.range(u*.4,u*.8)))});for(let c=0;c<8;c++)r("notice",160,224,(h,f,u,d)=>{h.fillStyle=d.pick(["#f8f6f0","#fff8c8","#f0f4f8","#fff0f0"]),h.fillRect(0,0,f,u),h.fillStyle=d.pick(["#c82828","#1a1a1a","#2a4ab8"]),ce(h,d.pick($_),f/2,36,26,f-20,Ce),h.fillStyle="#3a3a3a";for(let p=0;p<8;p++)h.fillRect(14,72+p*16,d.range(60,f-28),4);d.chance(.5)&&(h.strokeStyle="#c82828",h.lineWidth=3,h.beginPath(),h.arc(f-34,u-34,18,0,7),h.stroke()),h.fillStyle="rgba(200,200,200,0.8)",h.fillRect(f/2-20,0,40,8)});for(let c=0;c<4;c++)r("peel",256,256,(h,f,u,d)=>{let p=d.pick(["#cfc8bc","#bcc4c8","#d8d0c0","#a8b0a8"]);h.fillStyle=p,h.beginPath();for(let g=0;g<18;g++){let x=d.range(50,118);h.lineTo(128+Math.cos(g/18*6.28)*x,128+Math.sin(g/18*6.28)*x)}h.closePath(),h.fill(),h.strokeStyle="rgba(70,64,56,0.6)",h.lineWidth=3,h.stroke();for(let g=0;g<30;g++)h.fillStyle=`rgba(90,84,74,${d.range(.1,.3)})`,h.fillRect(d.range(40,216),d.range(40,216),d.range(2,8),d.range(2,8))});for(let c=0;c<2;c++)r("brick",256,192,(h,f,u,d)=>{h.save(),h.beginPath();for(let p=0;p<16;p++){let g=d.range(55,92);h.lineTo(128+Math.cos(p/16*6.28)*g*1.3,96+Math.sin(p/16*6.28)*g)}h.closePath(),h.clip(),h.fillStyle="#8a8070",h.fillRect(0,0,f,u);for(let p=0;p<u;p+=22)for(let g=-40;g<f;g+=56)h.fillStyle=d.pick(["#8e4a36","#7a3e2e","#9a5640"]),h.fillRect(g+(p/22%2?28:0)+2,p+2,52,18);h.restore(),h.strokeStyle="rgba(220,214,200,0.9)",h.lineWidth=5,h.beginPath()});for(let c=0;c<3;c++)r("cpatch",256,192,(h,f,u,d)=>{h.fillStyle=d.pick(["#b4b0a6","#c0bcb2","#9c988e"]),h.beginPath(),h.moveTo(d.range(0,30),d.range(0,30));for(let p=0;p<7;p++)h.lineTo(d.range(20,f-20),d.range(20,u-20));h.closePath(),h.fill();for(let p=0;p<120;p++)h.fillStyle=`rgba(80,76,70,${d.range(.05,.25)})`,h.fillRect(d.range(0,f),d.range(0,u),3,3)});for(let c=0;c<2;c++)r("chalk",256,128,(h,f,u,d)=>{h.strokeStyle=c?"#f0e050":"#f4f4f0",h.lineWidth=6,h.lineCap="round",h.beginPath(),h.moveTo(20,64),h.lineTo(200,64),h.lineTo(180,40),h.moveTo(200,64),h.lineTo(180,88),h.stroke(),h.fillStyle=h.strokeStyle,ce(h,String(d.int(10,99))+"-"+d.int(1,9),110,100,24,120,Ge,"700")});let l=new Es(t);return l.colorSpace=Ue,l.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),l.generateMipmaps=!0,l.minFilter=vn,l.needsUpdate=!0,l}var Ot={uAlbedoArr:{value:null},uEmissiveArr:{value:null},uNight:{value:0},uLamps:{value:0},uOcc:{value:.8},uWet:{value:0},uRain:{value:0},uTime:{value:0},uWind:{value:.4},uRefl:{value:null},uReflOn:{value:0},uReflMat:{value:new de},uRiverSdf:{value:null},uRiverRect:{value:new ve(-1200,-1200,2400,2400)},uFadeFar:{value:260},uFadeClose:{value:120},uGlowBoost:{value:1},uFogDensity:{value:.0012},uFogColor:{value:new ft},uSignBoost:{value:1}},wf=`
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
`;function j_(s,t){for(let i in Ot)s.uniforms[i]=Ot[i];let e=t.defines&&t.defines.DETAIL,n=t.defines&&t.defines.CLOSE?"uFadeClose":"uFadeFar";s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
      attribute vec4 aData;
      uniform float uTime; uniform float uWind; uniform mat4 uReflMat;
      varying vec4 vData; varying vec2 vTUv; varying vec3 vWPos; varying vec4 vReflCoord;`).replace("#include <begin_vertex>",`#include <begin_vertex>
      vData = aData; vTUv = uv;
      if ((int(aData.z + 0.5) & 16) != 0) {
        float sw = sin(uTime * 1.6 + position.x * 0.35 + position.z * 0.27) + 0.5 * sin(uTime * 2.7 + position.z * 0.6);
        transformed.x += sw * 0.06 * uWind * (0.5 + 0.5 * uWind);
        transformed.z += cos(uTime * 1.3 + position.x * 0.4) * 0.04 * uWind;
      }`).replace("#include <project_vertex>",`#include <project_vertex>
      vec4 wp4 = modelMatrix * vec4(transformed, 1.0);
      vWPos = wp4.xyz;
      vReflCoord = uReflMat * wp4;`),s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
      uniform sampler2DArray uAlbedoArr; uniform sampler2DArray uEmissiveArr;
      uniform float uNight; uniform float uLamps; uniform float uOcc; uniform float uWet; uniform float uTime; uniform float uRain;
      uniform sampler2D uRefl; uniform float uReflOn; uniform sampler2D uRiverSdf; uniform vec4 uRiverRect; uniform float uFadeFar; uniform float uFadeClose;
      varying vec4 vData; varying vec2 vTUv; varying vec3 vWPos; varying vec4 vReflCoord;
      ${wf}`).replace("#include <map_fragment>",`
      int fl = int(vData.z + 0.5);
      ${e?`{
        float dd = distance(vWPos.xz, cameraPosition.xz);
        float fade = smoothstep(${n} - 30.0, ${n}, dd);
        if (fade > 0.0 && h12(gl_FragCoord.xy) < fade) discard;
      }`:""}
      if ((fl & 2) != 0) {
        vec2 ruv = (vWPos.xz - uRiverRect.xy) / uRiverRect.zw;
        if (ruv.x > 0.0 && ruv.x < 1.0 && ruv.y > 0.0 && ruv.y < 1.0 && texture2D(uRiverSdf, ruv).r < 0.5) discard;
      }
      vec4 tA = texture(uAlbedoArr, vec3(vTUv, vData.x));
      diffuseColor.rgb *= tA.rgb;
      float gloss = tA.a;
      float wetMask = 0.0;
      if ((fl & 1) != 0) {
        float n1 = vnoise(vWPos.xz * 0.13) * 0.65 + vnoise(vWPos.xz * 0.7) * 0.35;
        float pud = smoothstep(0.42, 0.68, n1);
        wetMask = uWet * mix(0.5, 1.0, pud);
        diffuseColor.rgb *= mix(1.0, 0.45, wetMask);
      }
      if ((fl & 8) != 0) gloss = max(gloss, 0.85);`).replace("#include <roughnessmap_fragment>",`
      float roughnessFactor = mix(roughness, 0.08, gloss);
      roughnessFactor = mix(roughnessFactor, 0.04, wetMask);`).replace("#include <emissivemap_fragment>",`
      {
        float selfE = vData.y;
        if (selfE > 0.0) {
          bool always = (fl & 4) != 0;
          float on = always ? 1.0 : smoothstep(vData.w, vData.w + 0.06, uLamps);
          float dim = always ? mix(0.35, 1.0, uNight) : mix(0.15, 1.0, uNight);
          totalEmissiveRadiance = diffuseColor.rgb * selfE * on * dim;
        } else {
          vec4 tE = texture(uEmissiveArr, vec3(vTUv, vData.x));
          float lit = step(tE.a, vData.w * uOcc);
          totalEmissiveRadiance = tE.rgb * tE.rgb * lit * uNight * 2.2;
        }
      }`).replace("#include <opaque_fragment>",`
      if ((fl & 1) != 0 && uReflOn > 0.5) {
        vec2 rip = vec2(vnoise(vWPos.xz * 3.1 + uTime * 0.7 * uRain), vnoise(vWPos.zx * 2.7 - uTime * 0.6 * uRain)) - 0.5;
        vec4 rc = vReflCoord;
        rc.xy += rip * (0.012 + 0.035 * uRain + 0.02 * (1.0 - wetMask)) * rc.w;
        vec3 refl = texture2DProj(uRefl, rc).rgb;
        float ndv = clamp(dot(normal, geometryViewDir), 0.0, 1.0);
        float fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
        float k = mix(0.04, 0.9, wetMask) * mix(0.45, 1.0, fres);
        outgoingLight = outgoingLight * (1.0 - k * 0.6) + refl * k;
      }
      #include <opaque_fragment>`)}function Na(s=!1,t={}){let e=new ni({vertexColors:!0,roughness:.92,metalness:0,envMapIntensity:1,side:t.doubleSide?_n:ii});return e.defines=s?{DETAIL:1}:{},t.close&&(e.defines.CLOSE=1),e.onBeforeCompile=n=>j_(n,e),e.customProgramCacheKey=()=>"city"+(s?"D":"S")+(t.doubleSide?"2":"1")+(t.close?"C":""),e}function Tf(s,t=!1){let e=new ni({map:s,vertexColors:!0,roughness:.55,metalness:0,alphaTest:.5,side:ii});return e.defines=t?{DETAIL:1}:{},e.onBeforeCompile=n=>{for(let i in Ot)n.uniforms[i]=Ot[i];n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
        attribute vec4 aData; varying vec4 vData; varying vec3 vWPos;`).replace("#include <project_vertex>",`#include <project_vertex>
        vData = aData; vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
        uniform float uNight; uniform float uLamps; uniform float uTime; uniform float uFadeFar; uniform float uSignBoost;
        varying vec4 vData; varying vec3 vWPos;
        ${wf}`).replace("#include <map_fragment>",`#include <map_fragment>
        int fl = int(vData.z + 0.5);
        ${t?`{
          float dd = distance(vWPos.xz, cameraPosition.xz);
          float fade = smoothstep(uFadeFar - 40.0, uFadeFar, dd);
          if (fade > 0.0 && h12(gl_FragCoord.xy) < fade) discard;
        }`:""}`).replace("#include <emissivemap_fragment>",`
        {
          bool always = (fl & 4) != 0;
          float on = always ? 1.0 : smoothstep(vData.w, vData.w + 0.06, uLamps);
          // occasional neon flicker
          float fk = 1.0;
          if (vData.y > 2.5) { float t = floor(uTime * 12.0 + vWPos.x * 3.0); fk = h12(vec2(t, vWPos.z)) > 0.985 ? 0.25 : 1.0; }
          float dim = always ? mix(0.4, 1.0, uNight) : mix(0.08, 1.0, uNight);
          totalEmissiveRadiance = diffuseColor.rgb * vData.y * on * dim * fk * uSignBoost;
        }`)},e.customProgramCacheKey=()=>"sign"+(t?"D":"S"),e}function Ef(s=!0){return new ge({uniforms:Ot,defines:s?{DETAIL:1}:{},vertexShader:`
      attribute vec4 aGlow;
      attribute vec3 color;
      varying vec2 vUv; varying vec3 vCol; varying float vI; varying float vDist; varying float vKind;
      uniform float uLamps; uniform float uNight; uniform float uWet;
      void main() {
        vUv = uv;
        vCol = color;
        float kind = aGlow.z;
        bool halo = abs(kind - 1.0) < 0.5 || abs(kind - 3.0) < 0.5;
        bool always = kind > 1.5;
        vKind = halo ? 1.0 : 0.0;
        float on = always ? 1.0 : smoothstep(aGlow.y, aGlow.y + 0.06, uLamps);
        vI = aGlow.x * on * (always ? mix(0.25, 1.0, uNight) : uNight);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        if (halo) {
          mv.xy += (uv * 2.0 - 1.0) * aGlow.w;
          mv.z += aGlow.w * 0.5;
        } else {
          vI *= 1.0 + uWet * 0.5;
        }
        vDist = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
        if (vI <= 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }`,fragmentShader:`
      varying vec2 vUv; varying vec3 vCol; varying float vI; varying float vDist; varying float vKind;
      uniform float uFogDensity; uniform float uFadeFar; uniform float uGlowBoost;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r2 = dot(p, p);
        if (r2 > 1.0) discard;
        float a = vKind > 0.5 && vKind < 1.5 ? pow(1.0 - r2, 2.2) * 0.9 : (1.0 - r2) * (1.0 - r2) * (0.6 + 0.4 * exp(-r2 * 6.0));
        float fogF = exp(-uFogDensity * uFogDensity * vDist * vDist);
        float fade = 1.0;
        #ifdef DETAIL
          fade = 1.0 - smoothstep(uFadeFar - 60.0, uFadeFar, vDist);
        #endif
        gl_FragColor = vec4(vCol * a * vI * fogF * fade * uGlowBoost, 1.0);
      }`,transparent:!0,depthWrite:!1,blending:Bi,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}function rd(s){return new ge({uniforms:{...Ot,uMap:{value:s}},vertexShader:`
      attribute vec4 aData; attribute vec4 color;
      varying vec2 vUv; varying float vK; varying vec3 vWPos; varying vec3 vTint;
      void main() {
        vUv = uv; vK = aData.w; vTint = color.rgb;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,fragmentShader:`
      uniform sampler2D uMap; uniform float uFadeClose; uniform float uFogDensity; uniform float uWet;
      varying vec2 vUv; varying float vK; varying vec3 vWPos; varying vec3 vTint;
      void main() {
        vec4 t = texture2D(uMap, vUv);
        float d = distance(vWPos, cameraPosition);
        float fade = (1.0 - smoothstep(uFadeClose - 40.0, uFadeClose, d)) * exp(-uFogDensity * uFogDensity * d * d);
        float a = t.a * vK * fade;
        if (a < 0.004) discard;
        vec3 dirt = min(vec3(1.0), t.rgb * 3.2 * vTint);
        gl_FragColor = vec4(mix(vec3(1.0), dirt, a), 1.0);
      }`,transparent:!0,depthWrite:!1,blending:il,blendEquation:ki,blendSrc:rl,blendDst:la,blendSrcAlpha:la,blendDstAlpha:sl,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-4})}function ad(s){let t=new ni({map:s,vertexColors:!0,roughness:.8,metalness:0,alphaTest:.5,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-4});return t.onBeforeCompile=e=>{for(let n in Ot)e.uniforms[n]=Ot[n];e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
        attribute vec4 aData; varying vec4 vData; varying vec3 vWPos;`).replace("#include <project_vertex>",`#include <project_vertex>
        vData = aData; vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
        uniform float uFadeClose; uniform float uWet;
        varying vec4 vData; varying vec3 vWPos;
        ${wf}`).replace("#include <map_fragment>",`#include <map_fragment>
        {
          float dd = distance(vWPos.xz, cameraPosition.xz);
          float fade = smoothstep(uFadeClose - 30.0, uFadeClose, dd);
          if (fade > 0.0 && h12(gl_FragCoord.xy) < fade) discard;
        }`).replace("#include <roughnessmap_fragment>",`
        float roughnessFactor = roughness;
        if ((int(vData.z + 0.5) & 1) != 0) { roughnessFactor = mix(roughness, 0.12, uWet); diffuseColor.rgb *= mix(1.0, 0.6, uWet); }`)},t.customProgramCacheKey=()=>"decal",t}var Ne=1,ld=2,Oe=4,fe=8,Sn=16;var Jn=class{constructor(t=4096){this.cap=t,this.icap=t*2,this.n=0,this.ni=0,this.pos=new Float32Array(t*3),this.nrm=new Float32Array(t*3),this.uv=new Float32Array(t*2),this.col=new Uint8Array(t*4),this.dat=new Float32Array(t*4),this.idx=new Uint32Array(this.icap),this.ox=0,this.oy=0,this.oz=0,this.c=1,this.s=0,this.cr=255,this.cg=255,this.cb=255,this.layer=0,this.emis=0,this.flags=0,this.occ=0}get empty(){return this.ni===0}grow(t,e){if(this.n+t>this.cap){let n=this.cap*2;for(;this.n+t>n;)n*=2;let i=(r,a,o)=>{let l=new o(n*a);return l.set(r),l};this.pos=i(this.pos,3,Float32Array),this.nrm=i(this.nrm,3,Float32Array),this.uv=i(this.uv,2,Float32Array),this.col=i(this.col,4,Uint8Array),this.dat=i(this.dat,4,Float32Array),this.cap=n}if(this.ni+e>this.icap){let n=this.icap*2;for(;this.ni+e>n;)n*=2;let i=new Uint32Array(n);i.set(this.idx),this.idx=i,this.icap=n}}at(t,e,n,i=0){return this.ox=t,this.oy=e,this.oz=n,this.c=Math.cos(i),this.s=Math.sin(i),this}reset(){return this.at(0,0,0,0)}rgb(t,e,n){return this.cr=Af(t*255),this.cg=Af(e*255),this.cb=Af(n*255),this}hex(t){return typeof t=="string"&&(t=parseInt(t.slice(1),16)),this.cr=lc[t>>16&255],this.cg=lc[t>>8&255],this.cb=lc[t&255],this}white(){return this.cr=this.cg=this.cb=255,this}mat(t,e=0,n=0,i=0){return this.layer=t,this.emis=e,this.flags=n,this.occ=i,this}vert(t,e,n,i,r,a,o,l){let c=this.n++,h=this.c,f=this.s,u=c*3;this.pos[u]=this.ox+t*h+n*f,this.pos[u+1]=this.oy+e,this.pos[u+2]=this.oz-t*f+n*h,this.nrm[u]=i*h+a*f,this.nrm[u+1]=r,this.nrm[u+2]=-i*f+a*h,this.uv[c*2]=o,this.uv[c*2+1]=l;let d=c*4;return this.col[d]=this.cr,this.col[d+1]=this.cg,this.col[d+2]=this.cb,this.col[d+3]=255,this.dat[d]=this.layer,this.dat[d+1]=this.emis,this.dat[d+2]=this.flags,this.dat[d+3]=this.occ,c}tri(t,e,n){let i=this.ni;this.idx[i]=t,this.idx[i+1]=e,this.idx[i+2]=n,this.ni+=3}quad(t,e,n,i,r,a,o,l,c,h,f,u,d=0,p=0,g=1,x=1){this.grow(4,6);let m=i-t,_=r-e,v=a-n,y=h-t,b=f-e,w=u-n,M=_*w-v*b,T=v*y-m*w,P=m*b-_*y,R=Math.hypot(M,T,P)||1;M/=R,T/=R,P/=R;let C=this.vert(t,e,n,M,T,P,d,p);return this.vert(i,r,a,M,T,P,g,p),this.vert(o,l,c,M,T,P,g,x),this.vert(h,f,u,M,T,P,d,x),this.tri(C,C+1,C+2),this.tri(C,C+2,C+3),this}wall(t,e,n,i,r,a,o,l,c,h){return this.quad(t,r,e,n,r,i,n,a,i,t,a,e,o,l,c,h),this}wallT(t,e,n,i,r,a,o,l,c=0,h=0){let f=Math.hypot(n-t,i-e);return this.wall(t,e,n,i,r,a,c/o,(r+h)/l,(c+f)/o,(a+h)/l),this}flat(t,e,n,i,r,a=4,o=!1){let l=t/a,c=n/a,h=-i/a,f=-e/a;return o?this.quad(t,r,e,n,r,e,n,r,i,t,r,i,l,f,c,h):this.quad(t,r,i,n,r,i,n,r,e,t,r,e,l,h,c,f),this}flatUV(t,e,n,i,r,a=0,o=0,l=1,c=1){return this.quad(t,r,i,n,r,i,n,r,e,t,r,e,a,o,l,c),this}box(t,e,n,i,r,a,o=null){let l=o&&o.tile||od(this.layer),c=o&&o.sides!==void 0?o.sides:15,h=!o||o.top!==!1,f=o&&o.bottom,u=this.layer,d=o&&o.sideLayer!==void 0?o.sideLayer:u,p=o&&o.topLayer!==void 0?o.topLayer:u;return this.layer=d,c&1&&this.wallT(i,n,t,n,e,r,l,l,-i),c&2&&this.wallT(i,a,i,n,e,r,l,l,-a),c&4&&this.wallT(t,a,i,a,e,r,l,l,t),c&8&&this.wallT(t,n,t,a,e,r,l,l,n),this.layer=p,h&&this.flat(t,n,i,a,r,o&&o.topTile||l),f&&this.flat(t,n,i,a,e,l,!0),this.layer=u,this}cbox(t,e,n,i,r,a,o){return this.box(t-i/2,e,n-a/2,t+i/2,e+r,n+a/2,o),this}beam(t,e,n,i,r,a,o,l){let c=i-t,h=a-n,f=r-e,u=Math.hypot(c,h)||1e-6,d=-h/u*o/2,p=c/u*o/2,g=l/2,x=[t+d,e-g,n+p],m=[t-d,e-g,n-p],_=[t-d,e+g,n-p],v=[t+d,e+g,n+p],y=[x[0]+c,x[1]+f,x[2]+h],b=[m[0]+c,m[1]+f,m[2]+h],w=[_[0]+c,_[1]+f,_[2]+h],M=[v[0]+c,v[1]+f,v[2]+h],T=(P,R,C,D)=>this.quad(P[0],P[1],P[2],R[0],R[1],R[2],C[0],C[1],C[2],D[0],D[1],D[2],0,0,u/2,.5);return T(v,M,w,_),T(m,b,y,x),T(x,y,M,v),T(_,w,b,m),this}cyl(t,e,n,i,r,a,o=8,l=1,c=1){this.grow(o*4+2*(o+1),o*12);let h=e+a;for(let f=0;f<o;f++){let u=f/o*Math.PI*2,d=(f+1)/o*Math.PI*2,p=Math.cos(u),g=Math.sin(u),x=Math.cos(d),m=Math.sin(d),_=Math.cos((u+d)/2),v=Math.sin((u+d)/2),y=this.n,b=(i-r)/a,w=Math.hypot(1,b);this.vert(t+p*i,e,n+g*i,p/w,b/w,g/w,f/o*c,0),this.vert(t+x*i,e,n+m*i,x/w,b/w,m/w,(f+1)/o*c,0),this.vert(t+x*r,h,n+m*r,x/w,b/w,m/w,(f+1)/o*c,1),this.vert(t+p*r,h,n+g*r,p/w,b/w,g/w,f/o*c,1),this.tri(y,y+2,y+1),this.tri(y,y+3,y+2)}return l&1&&r>0&&this.disc(t,h,n,r,o,!1),l&2&&i>0&&this.disc(t,e,n,i,o,!0),this}cylUV(t,e,n,i,r,a,o,l,c,h,f,u){let d=e+o/2;for(let p=0;p<2;p++){let g=p?d:e,x=p?e+o:d,m=p?r:i,_=p?a:r,v=p?(h+u)/2:h,y=p?u:(h+u)/2;this.grow(l*4,l*6);for(let b=0;b<l;b++){let w=b/l*Math.PI*2,M=(b+1)/l*Math.PI*2,T=Math.cos(w),P=Math.sin(w),R=Math.cos(M),C=Math.sin(M),D=c+(f-c)*(b/l),F=c+(f-c)*((b+1)/l),I=this.n,H=p?.3:-.3;this.vert(t+T*m,g,n+P*m,T,H,P,D,v),this.vert(t+R*m,g,n+C*m,R,H,C,F,v),this.vert(t+R*_,x,n+C*_,R,H,C,F,y),this.vert(t+T*_,x,n+P*_,T,H,P,D,y),this.tri(I,I+2,I+1),this.tri(I,I+3,I+2)}}return this}disc(t,e,n,i,r=8,a=!1){this.grow(r+1,r*3);let o=a?-1:1,l=this.vert(t,e,n,0,o,0,.5,.5);for(let c=0;c<r;c++){let h=c/r*Math.PI*2;this.vert(t+Math.cos(h)*i,e,n+Math.sin(h)*i,0,o,0,.5+Math.cos(h)*.5,.5+Math.sin(h)*.5)}for(let c=0;c<r;c++){let h=l+1+c,f=l+1+(c+1)%r;a?this.tri(l,h,f):this.tri(l,f,h)}return this}blob(t,e,n,i,r,a,o=7,l=5,c=.15,h=1){this.grow((o+1)*(l+1),o*l*6);let f=this.n,u=h*9301+49297,d=()=>(u=(u*9301+49297)%233280,u/233280),p=[];for(let g=0;g<=o;g++)p.push(1+(d()-.5)*c*2);for(let g=0;g<=l;g++){let x=g/l*Math.PI,m=Math.sin(x),_=Math.cos(x);for(let v=0;v<=o;v++){let y=v/o*Math.PI*2,b=g===0||g===l?1:p[v%o]*(1+(d()-.5)*c),w=Math.cos(y)*m,M=_,T=Math.sin(y)*m;this.vert(t+w*i*b,e+M*r*b,n+T*a*b,w,M,T,v/o*2,g/l*2)}}for(let g=0;g<l;g++)for(let x=0;x<o;x++){let m=f+g*(o+1)+x,_=m+o+1;this.tri(m,m+1,_),this.tri(m+1,_+1,_)}return this}hipRoof(t,e,n,i,r,a,o=.4,l=3){t-=o,e-=o,n+=o,i+=o;let c=n-t,h=i-e,f=r+a;if(c>=h){let u=h/2,d=t+u,p=n-u,g=(e+i)/2;this.quad(t,r,i,n,r,i,p,f,g,d,f,g,0,0,c/l,u/l*1.3),this.quad(n,r,e,t,r,e,d,f,g,p,f,g,0,0,c/l,u/l*1.3),this.triFace(n,r,i,n,r,e,p,f,g,h/l,u/l),this.triFace(t,r,e,t,r,i,d,f,g,h/l,u/l)}else{let u=c/2,d=e+u,p=i-u,g=(t+n)/2;this.quad(n,r,i,n,r,e,g,f,d,g,f,p,0,0,h/l,u/l*1.3),this.quad(t,r,e,t,r,i,g,f,p,g,f,d,0,0,h/l,u/l*1.3),this.triFace(t,r,i,n,r,i,g,f,p,c/l,u/l),this.triFace(n,r,e,t,r,e,g,f,d,c/l,u/l)}return this}gableRoof(t,e,n,i,r,a,o,l=.4,c=3,h=null){t-=l,e-=l,n+=l,i+=l;let f=r+a;if(o){let u=(e+i)/2,d=n-t,p=(i-e)/2;this.quad(t,r,i,n,r,i,n,f,u,t,f,u,0,0,d/c,p/c*1.3),this.quad(n,r,e,t,r,e,t,f,u,n,f,u,0,0,d/c,p/c*1.3);let g=this.layer;h!==null&&(this.layer=h),this.triFace(n-l,r,i-l,n-l,r,e+l,n-l,f,u,1,1),this.triFace(t+l,r,e+l,t+l,r,i-l,t+l,f,u,1,1),this.layer=g}else{let u=(t+n)/2,d=i-e,p=(n-t)/2;this.quad(n,r,i,n,r,e,u,f,e,u,f,i,0,0,d/c,p/c*1.3),this.quad(t,r,e,t,r,i,u,f,i,u,f,e,0,0,d/c,p/c*1.3);let g=this.layer;h!==null&&(this.layer=h),this.triFace(t+l,r,i-l,n-l,r,i-l,u,f,i-l,1,1),this.triFace(n-l,r,e+l,t+l,r,e+l,u,f,e+l,1,1),this.layer=g}return this}triFace(t,e,n,i,r,a,o,l,c,h=1,f=1){this.grow(3,3);let u=i-t,d=r-e,p=a-n,g=o-t,x=l-e,m=c-n,_=d*m-p*x,v=p*g-u*m,y=u*x-d*g,b=Math.hypot(_,v,y)||1;_/=b,v/=b,y/=b;let w=this.vert(t,e,n,_,v,y,0,0);return this.vert(i,r,a,_,v,y,h,0),this.vert(o,l,c,_,v,y,h/2,f),this.tri(w,w+1,w+2),this}sign(t,e,n,i,r,a,o,l=!1,c=!0){let h=Math.cos(a),f=Math.sin(a),u=h*i/2,d=-f*i/2,p=f*.002,g=h*.002;return this.quad(t-u+p,e,n-d+g,t+u+p,e,n+d+g,t+u+p,e+r,n+d+g,t-u+p,e+r,n-d+g,o.u0,o.v0,o.u1,o.v1),l&&(c?this.quad(t+u-p,e,n+d-g,t-u-p,e,n-d-g,t-u-p,e+r,n-d-g,t+u-p,e+r,n+d-g,o.u0,o.v0,o.u1,o.v1):this.quad(t+u-p,e,n+d-g,t-u-p,e,n-d-g,t-u-p,e+r,n-d-g,t+u-p,e+r,n+d-g,o.u1,o.v0,o.u0,o.v1)),this}wallN(t,e,n,i,r,a,o,l,c,h,f,u,d,p){this.grow(4,6);let g=this.vert(t,r,e,o,0,l,f,u);return this.vert(n,r,i,c,0,h,d,u),this.vert(n,a,i,c,0,h,d,p),this.vert(t,a,e,o,0,l,f,p),this.tri(g,g+1,g+2),this.tri(g,g+2,g+3),this}outlineWalls(t,e,n,i=4,r=!1,a=0){let o=a,l=t.length;for(let c=0;c<l;c++){let h=t[c],f=t[(c+1)%l],u=f.x-h.x,d=f.z-h.z,p=Math.hypot(u,d);if(p<1e-4)continue;let g=h.k>=0&&h.k===f.k,x=-d/p,m=u/p,_=g?h.nx:x,v=g?h.nz:m,y=g?f.nx:x,b=g?f.nz:m;r?this.wallN(f.x,f.z,h.x,h.z,e,n,-y,-b,-_,-v,o/i,e/i,(o+p)/i,n/i):this.wallN(h.x,h.z,f.x,f.z,e,n,_,v,y,b,o/i,e/i,(o+p)/i,n/i),o+=p}return this}outlineCap(t,e,n=4,i=!1){let r=t.length;this.grow(r+1,r*3);let a=0,o=0;for(let h of t)a+=h.x,o+=h.z;a/=r,o/=r;let l=i?-1:1,c=this.vert(a,e,o,0,l,0,a/n,-o/n);for(let h of t)this.vert(h.x,e,h.z,0,l,0,h.x/n,-h.z/n);for(let h=0;h<r;h++){let f=c+1+h,u=c+1+(h+1)%r;i?this.tri(c,u,f):this.tri(c,f,u)}return this}outlineRing(t,e,n,i=4,r=!1,a=n){let o=t.length,l=r?-1:1;this.grow(o*2,o*6);let c=this.n;for(let h=0;h<o;h++)this.vert(t[h].x,n,t[h].z,0,l,0,t[h].x/i,-t[h].z/i),this.vert(e[h].x,a,e[h].z,0,l,0,e[h].x/i,-e[h].z/i);for(let h=0;h<o;h++){let f=(h+1)%o,u=c+h*2,d=u+1,p=c+f*2,g=p+1;r?(this.tri(u,d,p),this.tri(p,d,g)):(this.tri(u,p,d),this.tri(p,g,d))}return this}outlineSlope(t,e,n,i){let r=t.length;for(let a=0;a<r;a++){let o=(a+1)%r,l=t[a],c=t[o],h=e[o],f=e[a];Math.hypot(c.x-l.x,c.z-l.z)<1e-4&&Math.hypot(h.x-f.x,h.z-f.z)<1e-4||this.quad(l.x,n,l.z,c.x,n,c.z,h.x,i,h.z,f.x,i,f.z,0,0,1,.2)}return this}rrBand(t,e,n,i,r,a,o,l,c,h=4,f=0){let u=ci(t,e,n,i,r,a,-f),d=ci(t,e,n,i,r,a,c);return this.outlineWalls(d,o,l,h),this.outlineRing(d,u,l,h),this.outlineRing(d,u,o,h,!0),this}rbox(t,e,n,i,r,a,o=.08,l=2,c=-1,h=!1){o=Math.max(0,Math.min(o,(i-t)*.49,(a-n)*.49)),c<0&&(c=Math.min(o,(r-e)*.4));let f=od(this.layer),u=[o,o,o,o],d=Xi(t,n,i,a,u,l),p=r-c;if(this.outlineWalls(d,e,p,f),c>.002){let g=ci(t,n,i,a,u,l,-c);this.outlineSlope(d,g,p,r),this.outlineCap(g,r,f)}else this.outlineCap(d,r,f);return h&&this.outlineCap(d,e,f,!0),this}pipe(t,e,n,i,r,a,o,l=6){let c=i-t,h=r-e,f=a-n,u=Math.hypot(c,h,f)||1e-6,d=c/u,p=h/u,g=f/u,x,m,_;Math.abs(p)<.9?(x=-g,m=0,_=d):(x=1,m=0,_=0);let v=Math.hypot(x,m,_);x/=v,m/=v,_/=v;let y=p*_-g*m,b=g*x-d*_,w=d*m-p*x;this.grow((l+1)*2,l*6);let M=this.n;for(let T=0;T<=l;T++){let P=T/l*Math.PI*2,R=Math.cos(P),C=Math.sin(P),D=x*R+y*C,F=m*R+b*C,I=_*R+w*C;this.vert(t+D*o,e+F*o,n+I*o,D,F,I,T/l,0),this.vert(i+D*o,r+F*o,a+I*o,D,F,I,T/l,u)}for(let T=0;T<l;T++){let P=M+T*2;this.tri(P,P+2,P+1),this.tri(P+1,P+2,P+3)}return this}pipeLine(t,e,n=6){for(let i=0;i<t.length-1;i++){let r=t[i],a=t[i+1];this.pipe(r[0],r[1],r[2],a[0],a[1],a[2],e,n),i>0&&this.blob(r[0],r[1],r[2],e*1.05,e*1.05,e*1.05,n,3,0,1)}return this}xcyl(t,e,n,i,r,a=8,o=!0){this.grow((a+1)*2+(o?(a+2)*2:0),a*12);let l=this.n;for(let c=0;c<=a;c++){let h=c/a*Math.PI*2,f=Math.cos(h),u=Math.sin(h);this.vert(t,n+u*r,i+f*r,0,u,f,c/a,0),this.vert(e,n+u*r,i+f*r,0,u,f,c/a,1)}for(let c=0;c<a;c++){let h=l+c*2;this.tri(h,h+1,h+2),this.tri(h+1,h+3,h+2)}if(o)for(let[c,h]of[[t,-1],[e,1]]){let f=this.vert(c,n,i,h,0,0,.5,.5);for(let u=0;u<=a;u++){let d=u/a*Math.PI*2,p=Math.cos(d),g=Math.sin(d);this.vert(c,n+g*r,i+p*r,h,0,0,.5+p*.5,.5+g*.5)}for(let u=0;u<a;u++)h<0?this.tri(f,f+1+u,f+2+u):this.tri(f,f+2+u,f+1+u)}return this}toGeometry(){let t=new Ee,e=this.n;return t.setAttribute("position",new Be(this.pos.slice(0,e*3),3)),t.setAttribute("normal",new Be(this.nrm.slice(0,e*3),3)),t.setAttribute("uv",new Be(this.uv.slice(0,e*2),2)),t.setAttribute("color",new Be(this.col.slice(0,e*4),4,!0)),t.setAttribute("aData",new Be(this.dat.slice(0,e*4),4)),t.setIndex(new Be(this.idx.slice(0,this.ni),1)),t.computeBoundingSphere(),t.computeBoundingBox(),t}clear(){this.n=0,this.ni=0,this.reset()}};function Xi(s,t,e,n,i,r=3){let a=[],o=[[s,t,1,1,-Math.PI/2],[s,n,1,-1,-Math.PI],[e,n,-1,-1,-1.5*Math.PI],[e,t,-1,1,-2*Math.PI]];for(let l=0;l<4;l++){let[c,h,f,u,d]=o[l],p=i[l];if(!(p>.01)){a.push({x:c,z:h,nx:0,nz:0,k:-1});continue}let g=c+f*p,x=h+u*p;for(let m=0;m<=r;m++){let _=d-m/r*Math.PI/2,v=Math.cos(_),y=Math.sin(_);a.push({x:g+v*p,z:x+y*p,nx:v,nz:y,k:l})}}return a}function ci(s,t,e,n,i,r,a){let o=i.map(l=>l>.01?Math.max(.012,l+a):0);return Xi(s-a,t-a,e+a,n+a,o,r)}var lc=new Uint8Array(256);for(let s=0;s<256;s++){let t=s/255;lc[s]=Math.round((t<=.04045?t/12.92:Math.pow((t+.055)/1.055,2.4))*255)}function Af(s){return s<0?0:s>255?255:s|0}function od(s){let t=ai[s];return t&&t.tile||4}var jt=class s{constructor(t,e,n,i=0){this.ox=t,this.oz=e,this.oy=i,this.yaw=n,this.c=Math.round(Math.cos(n)*1e6)/1e6,this.s=Math.round(Math.sin(n)*1e6)/1e6}static forRect(t,e){switch(e){case"s":return Object.assign(new s(t.x0,t.z1,0),{W:t.x1-t.x0,D:t.z1-t.z0});case"n":return Object.assign(new s(t.x1,t.z0,Math.PI),{W:t.x1-t.x0,D:t.z1-t.z0});case"e":return Object.assign(new s(t.x1,t.z1,Math.PI/2),{W:t.z1-t.z0,D:t.x1-t.x0});default:return Object.assign(new s(t.x0,t.z0,-Math.PI/2),{W:t.z1-t.z0,D:t.x1-t.x0})}}wx(t,e){return this.ox+t*this.c+e*this.s}wz(t,e){return this.oz-t*this.s+e*this.c}use(t,e=0){return t.at(this.ox,this.oy+e,this.oz,this.yaw),t}rect(t,e,n,i){let r=this.wx(t,e),a=this.wz(t,e),o=this.wx(n,i),l=this.wz(n,i);return{x0:Math.min(r,o),z0:Math.min(a,l),x1:Math.max(r,o),z1:Math.max(a,l)}}box(t,e,n,i,r,a,o,l=0){let c=this.rect(e,i,r,o);t.box(c.x0,this.oy+n,c.z0,c.x1,this.oy+a,c.z1,l)}ramp(t,e,n,i,r,a,o,l,c=0){let h=this.rect(e,n,i,r),f=l==="+x"?1:l==="-x"?-1:0,u=l==="+z"?1:l==="-z"?-1:0,d=Math.round(f*this.c+u*this.s),p=Math.round(-f*this.s+u*this.c),g=d===1?0:d===-1?1:p===1?2:3;t.ramp(h.x0,this.oy+a,h.z0,h.x1,this.oy+o,h.z1,g,c)}light(t,e,n,i,r,a,o,l,c){t.light(this.wx(e,i),this.oy+n,this.wz(e,i),r,a,o,l,c)}},Da=class{constructor(){this.pos=[],this.uv=[],this.col=[],this.glow=[],this.idx=[],this.n=0}get empty(){return this.n===0}_v(t,e,n,i,r,a,o,l,c,h,f,u){return this.pos.push(t,e,n),this.uv.push(i,r),this.col.push(a,o,l),this.glow.push(c,h,f,u),this.n++}pool(t,e,n,i,r,a,o,l=!1,c=1,h=1){let f=l?2:0,u=i*c,d=i*h,p=this._v(t-u,e,n+d,0,0,r.r,r.g,r.b,a,o,f,0);this._v(t+u,e,n+d,1,0,r.r,r.g,r.b,a,o,f,0),this._v(t+u,e,n-d,1,1,r.r,r.g,r.b,a,o,f,0),this._v(t-u,e,n-d,0,1,r.r,r.g,r.b,a,o,f,0),this.idx.push(p,p+1,p+2,p,p+2,p+3)}wallPool(t,e,n,i,r,a,o,l,c,h,f=!1){let u=f?2:0,d=-r*a/2,p=i*a/2,g=i*.03,x=r*.03,m=this._v(t-d+g,e-o/2,n-p+x,0,0,l.r,l.g,l.b,c,h,u,0);this._v(t+d+g,e-o/2,n+p+x,1,0,l.r,l.g,l.b,c,h,u,0),this._v(t+d+g,e+o/2,n+p+x,1,1,l.r,l.g,l.b,c,h,u,0),this._v(t-d+g,e+o/2,n-p+x,0,1,l.r,l.g,l.b,c,h,u,0),this.idx.push(m,m+1,m+2,m,m+2,m+3,m,m+2,m+1,m,m+3,m+2)}halo(t,e,n,i,r,a,o,l=!1){let c=this._v(t,e,n,0,0,r.r,r.g,r.b,a,o,l?3:1,i);this._v(t,e,n,1,0,r.r,r.g,r.b,a,o,l?3:1,i),this._v(t,e,n,1,1,r.r,r.g,r.b,a,o,l?3:1,i),this._v(t,e,n,0,1,r.r,r.g,r.b,a,o,l?3:1,i),this.idx.push(c,c+1,c+2,c,c+2,c+3)}toGeometry(){let t=new Ee;return t.setAttribute("position",new ee(this.pos,3)),t.setAttribute("uv",new ee(this.uv,2)),t.setAttribute("color",new ee(this.col,3)),t.setAttribute("aGlow",new ee(this.glow,4)),t.setIndex(this.idx),t.computeBoundingSphere(),t}},cc=new ft;function Yt(s){return cc.set(s).convertSRGBToLinear(),{r:cc.r,g:cc.g,b:cc.b}}var za=class{constructor(t,e,n,i){this.mb=t,this.sb=e,this.gb=n,this.rng=i,this.cols=[],this.lights=[]}box(t,e,n,i,r,a,o=0){i-t<.001||a-n<.001||this.cols.push({t:0,x0:t,y0:e,z0:n,x1:i,y1:r,z1:a,m:o})}ramp(t,e,n,i,r,a,o,l=0){this.cols.push({t:1,x0:t,y0:e,z0:n,x1:i,y1:r,z1:a,d:o,m:l})}seg(t,e,n,i,r,a,o=.15,l=0){this.cols.push({t:2,ax:t,az:e,bx:n,bz:i,x0:Math.min(t,n)-o,x1:Math.max(t,n)+o,z0:Math.min(e,i)-o,z1:Math.max(e,i)+o,y0:r,y1:a,r:o,m:l})}light(t,e,n,i,r,a,o,l={}){let c=typeof i=="string"?Yt(i):i;this.lights.push({x:t,y:e,z:n,r:c.r,g:c.g,b:c.b,i:r,range:a,thr:o,always:!!l.always});let h=l.groundY!==void 0?l.groundY:.16;if(l.pool!==0){let f=l.pool||a*.55;this.gb.pool(t+(l.px||0),h+.02,n+(l.pz||0),f,c,(l.poolI||.3)*Math.min(1.6,r/3),o,!!l.always,l.sx||1,l.sz||1)}l.halo!==0&&this.gb.halo(t,e,n,l.halo||.6,c,l.haloI||.7,o,!!l.always)}};var br=Yt("#ffcf8f"),Q_=Yt("#ffb870"),hc=Yt("#e8f0ff"),t2=Yt("#f4f8ff"),MS=Yt("#ffb060"),e2=Yt("#ffb0c8"),n2=Yt("#ff7a3c"),i2={sides:15};function Ln(s,t,e,n,i,r){let a=s.mb;if(a.at(t,0,e,n).mat(S.METAL),i==="modern"){a.hex("#8a9096").cyl(0,0,0,.12,.08,7.6,6,1),a.beam(0,7.5,0,0,7.75,1.5,.1,.1),a.mat(S.WHITE,3.5,0,r).hex("#f4f8ff").cbox(0,7.55,1.6,.35,.08,.7),a.mat(S.METAL).hex("#5a6066").cbox(0,7.63,1.6,.42,.1,.8);let o=t+Math.sin(n)*1.6,l=e+Math.cos(n)*1.6;s.light(o,7.4,l,t2,4,16,r,{pool:6.5,halo:.9,haloI:.5})}else if(i==="classic"){a.hex("#2c2f33").cyl(0,0,0,.14,.09,4.6,8,1),a.cbox(0,0,0,.4,.5,.4),a.beam(-.7,4.5,0,.7,4.5,0,.06,.06);for(let o of[-.7,.7]){a.mat(S.WHITE,3,0,r).hex("#fff1d0").cyl(o,4.05,0,.18,.22,.45,6,1),a.mat(S.METAL).hex("#2c2f33").cyl(o,4.5,0,.26,.04,.18,6,0);let l=t+Math.cos(n)*o,c=e-Math.sin(n)*o;s.light(l,4.3,c,br,2.2,10,r,{pool:4.2,halo:.7})}}else if(i==="shop"){a.hex("#9aa0a6").cyl(0,0,0,.1,.08,5.5,6,1),a.mat(S.WHITE,3.2,0,r).hex("#ffffff").blob(0,5.7,0,.32,.32,.32,6,4,0,3);let o=kt.nobori[Math.abs(Math.round(t*3+e*7))%kt.nobori.length];s.sb.at(t,0,e,n).mat(0,1.2,0,r),s.sb.white().sign(.45,2.8,0,.6,1.9,Math.PI/2,o,!0),s.light(t,5.6,e,hc,2.6,12,r,{pool:4.5,halo:.8})}else if(i==="pole"){a.hex("#b9b6ae").beam(0,5.2,0,0,5.4,1,.06,.06),a.mat(S.WHITE,2.6,0,r).hex("#e8f0ff").cbox(0,5.25,1.05,.18,.08,.4);let o=t+Math.sin(n)*1.05,l=e+Math.cos(n)*1.05;s.light(o,5.2,l,hc,2.2,10,r,{pool:4.5,halo:.55})}else i==="lantern"&&(a.mat(S.WOOD).hex("#6a4a2e").cbox(0,0,0,.16,2.6,.16),a.mat(S.SHOJI,2.4,0,r).hex("#fff2d8").cbox(0,2.6,0,.42,.55,.42),a.mat(S.WOOD).hex("#3a2818").cbox(0,3.15,0,.55,.08,.55),s.light(t,2.85,e,Q_,1.6,8,r,{pool:3.2,halo:.6}));a.reset()}function cd(s,t,e,n,i=!1){let r=s.mb;r.at(t,0,e,n).mat(S.CONCRETE).hex("#bdbab2").cyl(0,0,0,.17,.12,9.2,7,1);for(let l=0;l<4;l++)r.mat(S.PAINT).hex(l%2?"#1a1a1a":"#f0c020").cyl(0,.3+l*.35,0,.176,.172,.35,7,0);r.mat(S.METAL).hex("#6a6c6e");for(let l=2.4,c=0;l<8.2;l+=.45,c++){let h=c%2?-1:1;r.box(-.02,l,h<0?-.34:.1,.02,l+.03,h<0?-.1:.34,i2)}if(r.mat(S.WHITE).hex("#e8e6dc").box(-.12,3,.16,.12,3.35,.175,{sides:4}),s.rng.chance(.35)){let l=s.rng.chance(.5)?2.4:-2.4;r.mat(S.WHITE).hex("#2a2a2a").pipe(0,7.2,0,l,.02,0,.012,3),r.mat(S.PAINT).hex("#f0c020").pipe(l*(1-.02/7.2),.02,0,l*(1-1.9/7.2),1.9,0,.05,6)}r.mat(S.METAL).hex("#55585c"),r.cbox(0,8.4,0,1.8,.1,.1),r.cbox(0,7.5,0,1.4,.1,.1);for(let l of[-.8,-.3,.3,.8])r.hex("#e8e8e0").cyl(l,8.5,0,.04,.04,.12,4,1);if(i&&(r.hex("#8f9499").cyl(.32,6,0,.26,.26,.9,8,3),r.hex("#8f9499").cyl(-.32,6,0,.22,.22,.75,8,3)),s.rng.chance(.5)){let l=kt.hsign[Math.floor(s.rng.next()*kt.hsign.length)];s.sb.at(t,0,e,n).mat(0,.6,0,.5).white(),s.sb.sign(0,2.2,.19,.38,1.2,0,{u0:l.u0,v0:l.v0,u1:l.u0+(l.u1-l.u0)*.3,v1:l.v1},!1)}r.reset();let a=Math.cos(n),o=Math.sin(n);return[-.8,-.3,.3,.8].map((l,c)=>({x:t+l*a,y:c%3===0?8.5:8.55,z:e-l*o}))}function Sr(s,t,e,n=.5,i=.035){s.reset().mat(S.WHITE).hex("#1b1c1e");let r=6,a=t.x,o=t.y,l=t.z;for(let c=1;c<=r;c++){let h=c/r,f=t.x+(e.x-t.x)*h,u=t.z+(e.z-t.z)*h,d=t.y+(e.y-t.y)*h-n*4*h*(1-h);s.beam(a,o,l,f,d,u,i,i),a=f,o=d,l=u}}function ds(s,t,e,n,i=1){let r=s.mb,a=s.sb,o=s.rng;for(let l=0;l<i;l++){let c=(l-(i-1)/2)*1.05,h=kt.vending[Math.floor(o.next()*kt.vending.length)],f=o.pick(["#d8262e","#1d5fbf","#efefef","#18a050","#2a2a2a","#f2a01a"]);r.at(t,0,e,n).mat(S.PAINT,0,fe).hex(f).rbox(c-.5,0,-.8,c+.5,1.83,0,.05,1,.04),r.mat(S.METAL).hex("#2a2a2a").box(c-.47,0,-.78,c+.47,.08,.02,{sides:4}),r.mat(S.WHITE,2.4,Oe).hex("#f4f8ff").box(c-.42,1.83,-.6,c+.42,1.9,-.05),a.at(t,0,e,n).mat(0,1.6,Oe,0).white().sign(c,.05,.004,.96,1.76,0,h,!1)}r.reset(),s.light(t+Math.sin(n)*.6,1.2,e+Math.cos(n)*.6,hc,1.6*Math.sqrt(i),6,0,{always:!0,pool:1.6+i*.5,halo:0,poolI:.8,px:Math.sin(n)*.5,pz:Math.cos(n)*.5}),s.box(Math.min(t-.6*i,t+.6*i),0,e-.6*i,t+.6*i,1.9,e+.6*i)}function fc(s,t,e,n,i){s.at(t,e,n,i).mat(S.PAINT).hex("#e4e4de").box(-.4,0,-.28,.4,.6,0),s.mat(S.GRATING).hex("#9a9a96").cyl(.08,.3,.005,.2,.2,.001,8,0),s.mat(S.METAL).hex("#4a4c4e").box(-.36,.06,0,.28,.54,.01,{sides:4,top:!1}),s.reset()}function cn(s,t,e,n,i=1,r=0){let a=s.mb,o=s.rng,l=Math.abs(Math.round(t*13+e*7))+1;if(a.at(t,r,e,o.next()*6.28),n==="bush"){a.mat(S.FOLIAGE,0,Sn).hex(o.pick(["#3f6b2e","#4a7a34","#365f28"])).blob(0,.45*i,0,.8*i,.55*i,.8*i,6,4,.2,l),a.reset();return}let c=(n==="pine"?5:n==="cherry"?3.2:5.5)*i;if(a.mat(S.BARK).hex(n==="cherry"?"#4a3430":"#5a4636").cyl(0,0,0,.22*i,.13*i,c,6,0),n==="cherry"){for(let u=0;u<5;u++){let d=u/5*Math.PI*2+o.next(),p=Math.cos(d)*1.8*i,g=Math.sin(d)*1.8*i;a.mat(S.BARK).hex("#4a3430").beam(0,c-.4,0,p,c+.9*i,g,.12*i,.12*i)}let f=["#f6c6d3","#f2b6c8","#f9d6e0","#eeaabf"];a.mat(S.BLOSSOM,0,Sn);for(let u=0;u<7;u++){let d=u/7*Math.PI*2+o.next()*.5,p=(u===0?0:o.range(1.3,2.4))*i;a.hex(o.pick(f)).blob(Math.cos(d)*p,c+o.range(.6,1.6)*i,Math.sin(d)*p,o.range(1.3,1.9)*i,o.range(.9,1.3)*i,o.range(1.3,1.9)*i,7,5,.25,l+u)}}else if(n==="pine"){a.mat(S.FOLIAGE,0,Sn);for(let h=0;h<4;h++){let f=o.next()*6.28,u=o.range(.5,1.6)*i;a.hex(o.pick(["#2f4a2a","#3a5530","#29402a"])).blob(Math.cos(f)*u,c-.5+h*.7*i,Math.sin(f)*u,1.4*i,.45*i,1.2*i,7,3,.2,l+h)}}else{let h=n==="ginkgo"?["#9cb43c","#a9be48","#8aa634"]:n==="maple"?["#b8462a","#c85a2a","#a33a22"]:["#4c7a34","#58873c","#41692c","#5f8f42"];a.mat(S.FOLIAGE,0,Sn);let f=n==="ginkgo";for(let u=0;u<4;u++){let d=o.next()*6.28,p=(u===0?0:o.range(.7,1.3))*i;a.hex(o.pick(h)).blob(Math.cos(d)*p,c+(f?u*.9:o.range(-.3,.8))*i,Math.sin(d)*p,(f?1.3:1.9)*i,(f?1.6:1.5)*i,(f?1.3:1.9)*i,7,5,.22,l+u)}}a.reset(),s.box(t-.25*i,r,e-.25*i,t+.25*i,r+c,e+.25*i)}function Un(s,t,e,n,i,r=1,a="lantern"){let o=kt[a]||kt.lantern,l=o[Math.abs(Math.round(t*7+n*3))%o.length];s.sb.at(t,e,n,0).mat(0,2.6,0,i).white(),s.sb.cylUV(0,0,0,.12*r,.24*r,.12*r,.62*r,8,l.u0,l.v0,l.u1,l.v1),s.sb.reset(),s.mb.at(t,e,n,0).mat(S.WHITE).hex("#151515").cyl(0,-.05*r,0,.13*r,.13*r,.06*r,6,3),s.mb.cyl(0,.6*r,0,.13*r,.13*r,.06*r,6,3),s.mb.reset();let c=a==="bonbori"?e2:n2;s.light(t,e+.3*r,n,c,1.2*r,5*r,i,{pool:1.8*r,halo:.55*r,haloI:.9})}function Yi(s,t,e,n,i){s.at(t,0,e,n).mat(S.WHITE).hex("#1a1a1a"),s.cyl(-.55,.33,0,.33,.33,.04,8,0),s.cyl(.5,.33,0,.33,.33,.04,8,0),s.hex(i),s.beam(-.55,.35,0,0,.6,0,.05,.05),s.beam(0,.6,0,.5,.35,0,.05,.05),s.beam(0,.6,0,.45,.85,0,.05,.05),s.beam(-.55,.35,0,-.2,.85,0,.05,.05),s.hex("#222").cbox(-.2,.85,0,.25,.06,.12),s.beam(.45,.95,-.25,.45,.95,.25,.04,.04),s.hex("#9a9a9a").cbox(.62,.7,0,.3,.2,.3),s.reset()}function uc(s,t,e){s.at(t,0,e,0).mat(S.METAL,0,fe).hex("#c4c8cc").cyl(0,0,0,.11,.11,.85,8,0),s.blob(0,.85,0,.11,.08,.11,8,3,0,1),s.hex("#2a2a2a").cyl(0,.55,0,.115,.115,.05,8,0),s.reset()}function hd(s,t,e,n){let i=s.mb;i.at(t,0,e,n).mat(S.PAINT).hex("#e86a1a").cyl(0,0,0,.05,.05,2.9,6,1),i.cbox(0,2.75,.05,.1,.1,.12),i.hex("#e86a1a").cyl(0,2.55,.18,.42,.42,.06,10,0),i.mat(S.METAL,0,fe).hex("#d8e0e8").disc(0,2.58,.25,.36,10,!1),i.reset()}function Rf(s,t,e,n){let i=kt.nobori[Math.floor(s.rng.next()*kt.nobori.length)];s.mb.at(t,0,e,n).mat(S.METAL).hex("#cfd2d4").cyl(0,0,0,.025,.025,2.6,4,1),s.mb.beam(0,2.55,0,.5,2.55,0,.02,.02),s.sb.at(t,0,e,n).mat(0,.25,0,.5).white().sign(.26,.6,0,.5,1.9,0,i,!0,!1),s.mb.reset()}function $n(s,t,e,n){s.at(t,0,e,n).mat(S.WOOD).hex("#8a6a4a").box(-.9,.42,-.22,.9,.48,.22),s.box(-.9,.5,-.3,.9,.85,-.24),s.mat(S.METAL).hex("#3a3c3e").box(-.8,0,-.2,-.72,.42,.2).box(.72,0,-.2,.8,.42,.2),s.reset()}function dc(s,t,e,n){s.at(t,0,e,n).mat(S.PAINT),["#2a6bd8","#e0e0e0","#2aa060"].forEach((r,a)=>{s.hex(r).cyl((a-1)*.42,0,0,.18,.2,.85,8,1),s.hex("#222").cyl((a-1)*.42,.85,0,.21,.21,.04,8,1)}),s.reset()}function pc(s,t,e,n=1,i){s.at(t,0,e,0).mat(S.CONCRETE).hex(i.pick(["#8a5a3a","#6a6a6a","#b8b0a0","#a04a2a"])).cyl(0,0,0,.2*n,.26*n,.38*n,7,1),s.mat(S.FOLIAGE,0,Sn).hex(i.pick(["#4a7a34","#3f6b2e","#5a8a3a"])).blob(0,.6*n,0,.32*n,.32*n,.32*n,6,4,.3,Math.round(t*10)),s.reset()}function fd(s,t,e,n,i){let r=kt.roadsign[i%kt.roadsign.length];s.mb.at(t,0,e,n).mat(S.METAL).hex("#c8cccf").cyl(0,0,0,.04,.04,2.9,5,1),s.sb.at(t,0,e,n).mat(0,.15,0,1).white().sign(0,2.25,.05,.62,.62,0,r,!0,!1),s.mb.reset()}function ud(s,t,e,n,i){s.reset().mat(S.PAINT).hex("#e8e8e2");let r=Math.hypot(n-t,i-e),a=Math.max(1,Math.round(r/2));for(let o=0;o<=a;o++){let l=o/a;s.at(t+(n-t)*l,0,e+(i-e)*l,0).cyl(0,0,0,.04,.04,.8,5,1)}s.reset(),s.beam(t,.75,e,n,.75,i,.05,.08),s.beam(t,.45,e,n,.45,i,.05,.08)}function dd(s,t,e,n){let i=s.mb;i.at(t,0,e,n).mat(S.PAINT).hex("#e0e0dc").box(-.5,0,-.5,.5,.15,.5),i.mat(S.WHITE_GLOSS,0,fe).hex("#a8c8c0").box(-.48,.15,-.48,.48,2.2,.48,{top:!1}),i.mat(S.PAINT).hex("#2a8a5a").box(-.52,2.2,-.52,.52,2.4,.52),i.mat(S.WHITE,2,0,.3).hex("#ffffff").box(-.3,2.2,-.3,.3,2.22,.3,{top:!1,bottom:!0}),i.mat(S.PAINT).hex("#3aa86a").box(-.2,1,-.45,.2,1.5,-.3),i.reset(),s.box(t-.52,0,e-.52,t+.52,2.4,e+.52)}function pd(s,t,e,n){s.at(t,0,e,n).mat(S.PAINT).hex("#d0201e").cyl(0,0,0,.08,.08,.7,6,1),s.box(-.25,.7,-.22,.25,1.35,.22),s.hex("#111").box(-.15,1.15,.22,.15,1.2,.23,{sides:4}),s.reset()}function md(s,t,e,n){let i=s.mb;i.at(t,0,e,n).mat(S.METAL).hex("#6a7076"),i.box(-2,0,-.9,-1.92,2.5,-.82).box(1.92,0,-.9,2,2.5,-.82),i.mat(S.PAINT).hex("#e8eaec").box(-2.2,2.5,-1.2,2.2,2.62,.4),i.mat(S.WHITE_GLOSS,0,fe).hex("#9fbfcf").box(-2,.3,-.9,2,2.4,-.86),i.mat(S.WHITE,2.2,0,.2).hex("#ffffff").box(-1.6,2.48,-.6,1.6,2.5,-.2,{top:!1,bottom:!0}),i.reset(),$n(i,t+Math.sin(n)*-.5,e+Math.cos(n)*-.5,n),s.mb.at(t,0,e,n).mat(S.METAL).hex("#c8ccce").cyl(2.6,0,-.3,.05,.05,2.6,6,1),s.mb.mat(S.PAINT).hex("#2a6ad8").cyl(2.6,2.3,-.3,.3,.3,.05,10,0),s.mb.reset(),s.light(t,2.4,e,hc,1.2,6,.2,{pool:2.6,halo:0})}function Cf(s,t,e){s.at(t,0,e,0).mat(S.PAINT).hex("#ff5a1a").cyl(0,0,0,.18,.03,.7,6,0),s.hex("#f0f0f0").cyl(0,.3,0,.115,.09,.12,6,0),s.hex("#222").box(-.22,0,-.22,.22,.04,.22),s.reset()}var mc="#1c242c",gd="#161616",s2=["#f2f2f0","#f2f2f0","#1a1a1c","#9aa0a6","#c8c8cc","#2a3a5a","#7a1a1a","#e8e0d0","#3a4a3a","#5a5e64","#b8a888"],r2=["#f2f2f0","#e8d8b0","#c8dce0","#f0c0c8","#9aa0a6","#1a1a1c","#d8e4c0","#f2f2f0"],a2=[["#1a1a1c","#e8c020"],["#f0c020","#1a1a1c"],["#2a7a4a","#f0f0e8"],["#e86a1a","#f0f0e8"],["#1a2a5a","#e8e8e0"]];function gc(s,t,e,n,i=.31,r=.2){s.mat(S.WHITE).hex(gd);for(let a of[e,n])s.xcyl(-t-.005,-t+r,i,a,i,8),s.xcyl(t-r,t+.005,i,a,i,8);s.mat(S.METAL,0,fe).hex("#a8acb0");for(let a of[e,n])s.xcyl(-t-.012,-t-.004,i,a,i*.55,6),s.xcyl(t+.004,t+.012,i,a,i*.55,6)}function xc(s,t,e,n,i,r){s.mat(S.WHITE_GLOSS,0,fe).hex("#e8ecf0"),s.box(-t+.08,i,e-.04,-t+.38,i+.1,e+.005,{sides:14}),s.box(t-.38,i,e-.04,t-.08,i+.1,e+.005,{sides:14}),s.hex("#b01818"),s.box(-t+.06,r,n-.005,-t+.3,r+.16,n+.04,{sides:11}),s.box(t-.3,r,n-.005,t-.06,r+.16,n+.04,{sides:11})}function _c(s,t,e,n,i){s.mat(S.WHITE).hex(i?"#f0d020":"#f4f4ee"),s.box(-.17,n,t-.01,.17,n+.17,t+.012,{sides:4}),s.box(-.17,n+.1,e-.012,.17,n+.27,e+.01,{sides:1})}function qi(s,t,e,n,i,r,a=!0){let o=s.mb;o.at(t,0,e,n);let l,c,h;if(i==="kei"){l=.74,c=1.7,h=1.75;let f=r.pick(r2);o.mat(S.PAINT,0,fe).hex(f),o.rbox(-l,.28,-c,l,.98,c,.22,2,.08),o.mat(S.WHITE_GLOSS,0,fe).hex(mc).rbox(-l+.02,.98,-c+.06,l-.02,1.5,c-.25,.18,2,.04),o.mat(S.PAINT,0,fe).hex(f).rbox(-l+.03,1.5,-c+.08,l-.03,h,c-.4,.17,2,.08),o.hex("#2a2a2a").rbox(-l+.02,.24,c-.18,l-.02,.5,c+.03,.12,1,.04),gc(o,l,c-.5,-c+.45,.28,.17),xc(o,l,c-.05,-c,.75,.75),_c(o,c+.03,-c,.3,!0)}else if(i==="van"){l=.85,c=2.35,h=1.98;let f=r.chance(.75)?"#f2f2f0":r.pick(["#9aa0a6","#1a1a1c","#c8c0a8"]);if(o.mat(S.PAINT,0,fe).hex(f),o.rbox(-l,.32,-c,l,h,c,.2,2,.12),o.mat(S.WHITE_GLOSS,0,fe).hex(mc),o.box(-l-.012,1.2,.3,l+.012,1.78,2.05,{sides:10,top:!1}),o.box(-l+.12,1.12,c-.02,l-.12,1.82,c+.012,{sides:4,top:!1}),o.box(-l-.012,1.25,-1.9,l+.012,1.7,-.2,{sides:10,top:!1}),o.mat(S.PAINT).hex("#2a2a2a").rbox(-l+.02,.26,c-.15,l-.02,.55,c+.06,.12,1,.04),gc(o,l,c-.65,-c+.7,.32,.2),xc(o,l,c,-c,.75,.8),_c(o,c+.06,-c,.32,!1),r.chance(.3)){o.mat(S.METAL).hex("#3a3c3e");for(let u of[-1.5,0,1.5])o.box(-l+.1,h,u-.03,l-.1,h+.08,u+.03)}}else if(i==="truck"){l=.74,c=1.7,h=1.8;let f=r.chance(.85)?"#f2f2f0":"#c8c8cc";if(o.mat(S.PAINT,0,fe).hex(f),o.rbox(-l,.3,.55,l,1.05,c,.16,2,.06),o.mat(S.WHITE_GLOSS,0,fe).hex(mc).rbox(-l+.02,1.05,.6,l-.02,1.52,c-.12,.14,2,.04),o.mat(S.PAINT,0,fe).hex(f).rbox(-l+.03,1.52,.62,l-.03,h,c-.25,.14,2,.06),o.mat(S.METAL).hex("#3a3c3e").box(-l+.05,.4,-c,l-.05,.6,.55),o.mat(S.PAINT).hex(f).box(-l,.6,-c,l,.68,.5),o.box(-l,.68,-c,-l+.04,.98,.5).box(l-.04,.68,-c,l,.98,.5),o.box(-l,.68,-c,l,.98,-c+.04).box(-l,.68,.46,l,1.3,.5),r.chance(.6)){o.mat(S.PAINT).hex(r.pick(["#2a6ad8","#e8c020","#3a8a4a","#c83030"]));for(let u=0;u<r.int(1,4);u++)o.box(-.6+u%2*.62,.68,-1.5+Math.floor(u/2)*.7,-.05+u%2*.62,1,-.9+Math.floor(u/2)*.7)}else r.chance(.5)&&o.mat(S.PAINT).hex("#3a5a8a").blob(0,.85,-.6,.7,.3,1,6,3,.2,7);gc(o,l,c-.45,-c+.5,.27,.17),xc(o,l,c,-c,.72,.62),_c(o,c,-c,.32,!0)}else{l=.86,c=i==="wagon"?2.3:2.25,h=1.45;let f=i==="taxi",u=f?r.pick(a2):null,d=f?u[0]:r.pick(s2);o.mat(S.PAINT,0,fe).hex(d),o.rbox(-l,.3,-c,l,.92,c,.3,2,.14),f&&o.hex(u[1]).box(-l-.006,.7,-c+.5,l+.006,.78,c-.6,{sides:10,top:!1});let p=i==="wagon"?-c+.15:-1.25;o.mat(S.WHITE_GLOSS,0,fe).hex(mc).rbox(-l+.06,.92,p,l-.06,1.3,.95,.24,2,.06),o.mat(S.PAINT,0,fe).hex(d).rbox(-l+.1,1.3,p+.12,l-.1,h,.75,.22,2,.08),o.hex("#2a2a2a").rbox(-l+.02,.26,c-.12,l-.02,.5,c+.04,.14,1,.04),o.rbox(-l+.02,.26,-c-.04,l-.02,.5,-c+.12,.14,1,.04),o.hex(d).box(-l-.12,.95,.75,-l,1.08,.85).box(l,.95,.75,l+.12,1.08,.85),gc(o,l,c-.75,-c+.75,.31,.2),xc(o,l,c,-c,.66,.7),_c(o,c+.04,-c-.04,.3,!1),f&&(o.mat(S.WHITE,1.6,0,.05+r.next()*.2).hex("#fff0c8").rbox(-.22,h,-.15,.22,h+.16,.1,.05,1,.03),o.mat(S.WHITE,2.2,Oe).hex(r.chance(.6)?"#ff3020":"#30d040").box(.25,.98,.86,.5,1.06,.88))}if(o.reset(),a){let f=Math.abs(Math.cos(n)),u=Math.abs(Math.sin(n)),d=l*f+c*u,p=l*u+c*f;s.box(t-d,0,e-p,t+d,Math.min(h,1.6),e+p)}}function If(s,t){let e=s.next();return t==="residential"||t==="oldtown"?e<.4?"kei":e<.6?"sedan":e<.75?"wagon":e<.88?"van":"truck":t==="harbor"?e<.35?"truck":e<.7?"van":"sedan":e<.3?"kei":e<.65?"sedan":e<.78?"wagon":e<.92?"van":"truck"}function Fa(s,t,e,n,i){let r=s.mb,a=i.pick(["#f2f2f0","#1a1a1c","#c83030","#2a5ab8","#e8c8a0","#8ab8c8","#3a6a3a"]);r.at(t,0,e,n),r.mat(S.WHITE).hex(gd).xcyl(-.05,.05,.22,.6,.22,7).xcyl(-.05,.05,.22,-.55,.22,7),r.mat(S.PAINT,0,fe).hex(a),r.rbox(-.18,.28,-.75,.18,.62,-.05,.1,2,.06),r.rbox(-.15,.22,-.1,.15,.32,.45,.06,1,.02),r.rbox(-.2,.3,.42,.2,.95,.62,.08,2,.04),r.hex("#2a2a2a").rbox(-.16,.62,-.7,.16,.72,-.1,.07,2,.03),r.mat(S.METAL).hex("#3a3c3e").pipe(0,.95,.55,0,1.08,.5,.025,4),r.pipe(-.32,1.08,.5,.32,1.08,.5,.018,4),r.mat(S.WHITE_GLOSS,0,fe).hex("#e8ecf0").box(-.07,.98,.6,.07,1.06,.66),i.chance(.5)&&r.mat(S.PAINT).hex("#2a2a2a").box(-.2,.72,-.78,.2,1,-.42),r.reset(),s.box(t-.45,0,e-.45,t+.45,1,e+.45)}var ES=Yt("#fff0c8");var xd=Yt("#ff3a20"),o2=Yt("#fff0d8");function _d(s,t,e,n){let i=s.mb;i.at(t,0,e,n).mat(S.PAINT,0,fe).hex("#d42020"),i.cyl(0,0,0,.16,.16,.08,8,1),i.cyl(0,.08,0,.12,.12,.5,8,0),i.blob(0,.58,0,.13,.1,.13,8,3,0,1),i.cyl(0,.66,0,.035,.035,.06,5,1),i.xcyl(-.24,-.1,.42,0,.055,6).xcyl(.1,.24,.42,0,.055,6),i.mat(S.METAL).hex("#c8c8c0").xcyl(-.27,-.24,.42,0,.065,6).xcyl(.24,.27,.42,0,.065,6),i.mat(S.METAL).hex("#c8ccce").cyl(.55,0,-.1,.03,.03,2.4,5,1),i.mat(S.PAINT).hex("#d82020").rbox(.33,1.95,-.08,.77,2.4,-.04,.05,1,.01),i.mat(S.WHITE).hex("#f4f4f0").box(.37,2.12,-.04,.73,2.2,-.035,{sides:4,top:!1}),i.reset(),s.box(t-.2,0,e-.2,t+.2,.7,e+.2)}function vd(s,t,e,n,i){let r=s.mb,a=i.range(.7,1.1),o=i.range(1,1.4),l=i.range(.35,.5);r.at(t,0,e,n).mat(S.CONCRETE).hex("#a8a49c").box(-a/2-.05,0,-l/2-.05,a/2+.05,.12,l/2+.05),r.mat(S.PAINT).hex(i.pick(["#9aa49a","#b8bab4","#8a9a8a","#c4c0b0"])),r.rbox(-a/2,.12,-l/2,a/2,.12+o,l/2,.06,2,.04),r.mat(S.GRATING).hex("#7a7c78").box(-a/2+.08,.25,l/2,a/2-.08,.4,l/2+.005,{sides:4,top:!1}),r.mat(S.METAL).hex("#5a5c5a").box(a/2-.12,.6,l/2,a/2-.08,.8,l/2+.02),r.mat(S.WHITE).hex("#f0f0e8").box(-a/2+.1,o-.1,l/2,-a/2+.4,o-.02,l/2+.004,{sides:4,top:!1}),r.reset(),s.box(t-Math.max(a,l)/2,0,e-Math.max(a,l)/2,t+Math.max(a,l)/2,o+.12,e+Math.max(a,l)/2)}function yd(s,t,e,n,i){let r=s.mb;if(r.at(t,0,e,n),i.chance(.5)){let a=i.int(3,8);for(let o=0;o<a;o++){let l=i.range(-.6,.6),c=i.range(-.35,.35);r.mat(S.WHITE_GLOSS,0,fe).hex(i.pick(["#e8ecee","#dfe6ea","#f0f0e8","#c8d8e8"])),r.blob(l,.22,c,.26,.24,.24,6,4,.25,o+3)}r.mat(S.NETTING).hex(i.chance(.7)?"#3a8a4a":"#e8c020").blob(0,.15,0,.95,.42,.6,7,4,.12,9)}else r.mat(S.CHAINLINK).hex("#c8d0c8").box(-.8,.02,-.45,.8,.95,.45),r.mat(S.METAL).hex("#3a7a4a").box(-.82,.95,-.47,.82,1,.47),r.box(-.82,0,-.47,-.78,.95,-.43).box(.78,0,-.47,.82,.95,-.43),r.box(-.82,0,.43,-.78,.95,.47).box(.78,0,.43,.82,.95,.47);r.mat(S.METAL).hex("#c8ccce").cyl(.95,0,0,.025,.025,1.3,4,1),r.mat(S.WHITE).hex("#f2f0e8").box(.7,1,-.01,1.2,1.35,.01),r.mat(S.PAINT).hex("#2a8a4a").box(.7,1.28,-.012,1.2,1.35,.012),r.reset(),s.box(t-.85,0,e-.85,t+.85,.9,e+.85)}function Md(s,t,e,n,i){let r=s.mb;r.at(t,0,e,n).mat(S.STONE_PATH).hex("#8a8680").box(-.55,0,-.45,.55,.35,.45),r.mat(S.WOOD).hex("#6a4a2e"),r.box(-.45,.35,-.38,-.4,1.35,-.33).box(.4,.35,-.38,.45,1.35,-.33),r.box(-.45,.35,.33,-.4,1.35,.38).box(.4,.35,.33,.45,1.35,.38),r.box(-.45,.35,-.38,.45,1.25,-.33),r.mat(S.ROOF_TILE_GREY).hex("#ffffff").gableRoof(-.6,-.55,.6,.55,1.35,.35,!1,.12,1);let a=i.int(1,3);for(let o=0;o<a;o++){let l=(o-(a-1)/2)*.24;r.mat(S.CONCRETE).hex("#9a968c").cyl(l,.35,0,.08,.07,.32,6,1),r.blob(l,.75,0,.065,.075,.065,6,3,0,o+1),r.mat(S.PAINT).hex("#c82020").cyl(l,.52,0,.095,.08,.14,6,0)}r.mat(S.WHITE).hex("#f0f0e8").cyl(-.3,.35,.25,.04,.04,.06,6,1),r.mat(S.FOLIAGE,0,Sn).hex("#e8c040").blob(.32,.5,.25,.08,.1,.08,4,3,.3,4),r.reset(),Un(s,t+Math.cos(n)*.32+Math.sin(n)*.25,1.05,e-Math.sin(n)*.32+Math.cos(n)*.25,.1,.35),s.box(t-.55,0,e-.55,t+.55,1.5,e+.55)}function bd(s,t,e,n,i,r){let a=s.mb;a.at(t,0,e,n).mat(S.CONCRETE).hex(r.pick(["#b8b4ac","#a09c94","#c8c0b0"])),a.rbox(-i/2,0,-.45,i/2,.55,.45,.18,3,.05),a.mat(S.DIRT).hex("#5a4a3a").box(-i/2+.1,.5,-.35,i/2-.1,.53,.35,{sides:0}),a.mat(S.FOLIAGE,0,Sn);for(let c=-i/2+.4;c<i/2-.3;c+=.55)a.hex(r.pick(["#3f6b2e","#4a7a34","#5a8a3a","#355a28"])).blob(c,.75,0,.36,.3,.34,6,4,.3,Math.round(c*13+t)),r.chance(.2)&&a.hex(r.pick(["#e85a8a","#f4e04a","#f0f0f0"])).blob(c+.1,.95,.1,.1,.1,.1,4,2,.2,2);a.reset();let o=Math.abs(Math.cos(n)),l=Math.abs(Math.sin(n));s.box(t-i/2*o-.45*l,0,e-i/2*l-.45*o,t+i/2*o+.45*l,.6,e+i/2*l+.45*o)}function Sd(s,t,e,n,i){let r=s.mb;r.at(t,0,e,n).mat(S.METAL).hex("#4a5a4a"),r.box(-.95,0,-.04,-.89,1.9,.04).box(.89,0,-.04,.95,1.9,.04),r.mat(S.WOOD).hex("#8a7050").box(-.9,.8,-.03,.9,1.85,.03),r.mat(S.METAL).hex("#3a4a3a").box(-1.05,1.88,-.22,1.05,1.95,.22);for(let a=0;a<i.int(3,6);a++){let o=i.range(-.75,.6),l=i.range(.9,1.5);r.mat(S.WHITE).hex(i.pick(["#f4f2ea","#fff8c8","#e8f0f8","#ffe0e0","#e0f4e0"])).box(o,l,.03,o+i.range(.2,.32),l+i.range(.25,.32),.035+a*.001,{sides:4,top:!1})}r.reset(),s.box(t-.6,0,e-.6,t+.6,1.95,e+.6)}function wd(s,t,e,n,i,r){let a=s.mb;a.at(t,0,e,n).mat(S.METAL).hex("#8a9096");let o=i*.6;a.box(-o/2,0,-.05,o/2,.08,.05);for(let h=0;h<i;h++)a.box(-o/2+.3+h*.6-.02,.08,-.25,-o/2+.3+h*.6+.02,.3,.25);a.reset();let l=Math.cos(n),c=Math.sin(n);for(let h=0;h<i;h++){if(!r.chance(.75))continue;let f=-o/2+.3+h*.6;Yi(a,t+l*f,e-c*f,n+Math.PI/2+r.range(-.08,.08),r.pick(["#c0c4c8","#2a2a2a","#c83030","#3050a0","#e8e8e0","#e8c020"]))}}function Td(s,t,e,n,i=0){let r=s.mb;r.at(t,0,e,n).mat(S.PAINT).hex("#f0f0ea"),r.box(-.62,0,-.18,-.55,.85,.18).box(.55,0,-.18,.62,.85,.18);for(let a=0;a<6;a++)r.hex(a%2?"#1a1a1a":"#f0c020").box(-.6+a*.2,.62,-.02,-.4+a*.2,.8,.02);r.mat(S.WHITE,2.6,Oe).hex("#ff4020").blob(.58,.95,0,.06,.06,.06,5,3,0,1),r.reset(),s.gb.halo(t+Math.cos(n)*.58,.95,e-Math.sin(n)*.58,.35,xd,.8,i,!0),s.box(t-.6,0,e-.6,t+.6,.9,e+.6)}function Ed(s,t,e,n,i){let r=Math.cos(n),a=Math.sin(n),o=(p,g)=>[t+r*p+a*g,e-a*p+r*g];for(let p=-4;p<=4;p+=1.6){let[g,x]=o(p,0);Cf(s.mb,g,x)}for(let p of[-4.8,4.8]){let[g,x]=o(p,.9);Td(s,g,x,n+Math.PI/2,.02)}s.mb.reset().mat(S.ASPHALT).hex("#3a3a3c");let[l,c]=o(0,1);s.mb.at(l,0,c,n).box(-3,.005,-.7,3,.02,.7,{sides:0}),s.mb.reset();let[h,f]=o(i.range(-1.5,1.5),1.2);qi(s,h,f,n+Math.PI/2,"truck",i);let[u,d]=o(3.2,1.9);s.mb.at(u,0,d,0).mat(S.METAL).hex("#e8c020"),s.mb.beam(0,0,-.3,0,2.2,0,.04,.04).beam(.26,0,.15,0,2.2,0,.04,.04).beam(-.26,0,.15,0,2.2,0,.04,.04),s.mb.mat(S.WHITE,3,0,0).hex("#fff4e0").box(-.25,2.2,-.1,.25,2.45,.1),s.mb.reset(),s.light(u,2.3,d,o2,2.2,10,0,{pool:4,halo:.6}),s.box(u-.3,0,d-.3,u+.3,2.4,d+.3)}function Ad(s,t,e,n){let i=s.mb,r=e.W,a=e.D;i.reset().mat(S.DIRT,0,1).hex("#ffffff").flat(t.x0,t.z0,t.x1,t.z1,.03,4);let o=r/2-2.2,l=r/2+2.2,c=(g,x,m,_)=>{e.use(i).mat(S.PAINT).hex("#ecece6").box(Math.min(g,m),0,Math.min(x,_),Math.max(g,m),2.8,Math.max(x,_)),i.hex("#2a8a4a").box(Math.min(g,m)-.005,2.3,Math.min(x,_)-.005,Math.max(g,m)+.005,2.5,Math.max(x,_)+.005,{top:!1}),e.box(s,Math.min(g,m),0,Math.min(x,_),Math.max(g,m),2.8,Math.max(x,_))};c(.1,-.15,o,-.05),c(l,-.15,r-.1,-.05),c(.1,-a+.1,r-.1,-a+.2),c(.1,-a+.1,.2,-.05),c(r-.2,-a+.1,r-.1,-.05),e.use(i).mat(S.CHAINLINK).hex("#d8dcd8").box(o,.05,-.12,o+2.2,2.4,-.08),e.box(s,o,0,-.12,o+2.2,2.4,-.08);let h=1.2,f=Math.min(r-1.2,h+n.range(5,9)),u=-a+1.2,d=Math.min(-2.5,u+n.range(4,7)),p=n.range(9,16);if(f-h>2&&d-u>2){e.use(i).mat(S.CONCRETE).hex("#9a968e").box(h+.6,0,u+.6,f-.6,p*n.range(.4,.8),d-.6),i.mat(S.NETTING).hex(n.chance(.5)?"#ffffff":"#a8c8a0"),i.box(h,.3,u,f,p,d,{top:!1}),i.mat(S.METAL).hex("#8a8e92");for(let g of[h-.04,f])for(let x of[u-.04,d])i.box(g,0,x,g+.05,p+1,x+.05);for(let g=1.8;g<p;g+=1.8)i.box(h-.05,g,d,f+.05,g+.05,d+.05).box(h-.05,g,u-.05,f+.05,g+.05,u);e.box(s,h,0,u,f,p,d),e.use(i).mat(S.WHITE,2.6,Oe).hex("#ff3020").box(f-.15,p+1,d-.1,f+.05,p+1.15,d+.1),e.light(s,f,p+1.1,d,xd,.6,4,0,{always:!0,pool:0,halo:.5,haloI:.8})}r>9&&(e.use(i).mat(S.CORRUGATED).hex("#e8e8e0").box(r-4.4,0,-4.2,r-.6,2.5,-2),i.mat(S.WHITE_GLOSS,0,fe).hex("#506070").box(r-3.8,1.2,-2,r-2.6,1.9,-1.99,{sides:4}),e.box(s,r-4.4,0,-4.2,r-.6,2.5,-2),e.use(i).mat(S.PAINT).hex("#3a7ad8").box(.7,0,-2.4,1.6,2.3,-1.5),e.box(s,.7,0,-2.4,1.6,2.3,-1.5)),i.reset();for(let g=0;g<3;g++)Cf(i,e.wx(o+.6+g*1.4,.6),e.wz(o+.6+g*1.4,.6));Td(s,e.wx(l+.8,.5),e.wz(l+.8,.5),e.yaw,.02),e.use(i).mat(S.WHITE).hex("#f4f4f0").box(1,1,-.04,2.2,2.2,0),i.mat(S.PAINT).hex("#2a8a4a").box(1,2,-.002,2.2,2.2,.004,{sides:4}),i.reset()}var l2={tower:[.5,1.2,4],office:[.35,.9,4],dept:[.4,.9,4],commercial:[.2,.5,2],pencil:[.12,.3,2],hotel:[.15,.35,2],konbini:[.25,.35,2],apartment:[.08,.14,2],apaato:[.05,.09,2],izakaya:[.05,.1,2],house:[.05,.08,2],warehouse:[.03,.06,2]};function Rd(s,t){let e=l2[s.type];if(!e)return;let n=s.lot.touch||{},i=s.lot.corner?n.n&&n.w?0:n.w&&n.s?1:n.s&&n.e?2:n.e&&n.n?3:-1:-1,r=i>=0&&((s.type==="office"||s.type==="dept")&&t.chance(.6)||s.type==="commercial"&&t.chance(.4));for(let o of s.shells){if(o.pitched)continue;let l=o.x1-o.x0,c=o.z1-o.z0,h=t.range(e[0],e[1]),f=e[2];s.type==="tower"&&o.y0>1&&t.chance(.45)&&(h=Math.min(7,Math.min(l,c)*t.range(.12,.25)),f=8);let u=[h,h,h,h];r&&o.y0<1&&(u[i]=Qt(Math.min(l,c)*.28,2.2,6),f=8);let d=[[o.x0,o.z0],[o.x0,o.z1],[o.x1,o.z1],[o.x1,o.z0]];for(let g=0;g<4;g++)for(let x of s.shells)x===o||x.y0>=o.y1-.01||x.y1<=o.y0+.01||d[g][0]>x.x0-.06&&d[g][0]<x.x1+.06&&d[g][1]>x.z0-.06&&d[g][1]<x.z1+.06&&(u[g]=0);let p=Math.min(l,c)*.45;for(let g=0;g<4;g++)u[g]=Math.min(u[g],p);u.every(g=>g<.01)||(o.rc=u,o.seg=f)}let a=s.shells[0];if(a&&a.rc&&s.F){let o={n:[0,3],s:[1,2],e:[2,3],w:[0,1]}[s.front],l=Math.max(a.rc[o[0]],a.rc[o[1]]);for(let c of s.farSigns)c.kind==="vsign"&&(c.x=Qt(c.x,l+.5,s.F.W-l-.5))}}function c2(s,t,e){if(!s||t<.05)return null;let n={f:s};if(s.g>=0&&s.gh>0){let r=ai[s.g],a=Math.max(1,Math.round(t/4));n.g=!0,n.gTop=Math.min(e.y1,e.y0+s.gh),n.ug1=a/(r.bays||1)}let i=ai[s.L];if(n.meta=i,i.bays){let r=Math.max(1,Math.round(t/s.bay));n.bays=!0,n.nb=r,n.uu1=r/i.bays,n.vs=1/(s.fh*i.floors)}else n.t=i.tile||4,n.uu1=t/n.t;return n.ugpm=n.g?n.ug1/t:0,n.uupm=n.uu1/t,n}function Lf(s){let[t,e,n,i]=s.rc||[0,0,0,0],{x0:r,z0:a,x1:o,z1:l}=s,c=[{k:"n",f:s.f.n,ax:o-i,az:a,bx:r+t,bz:a,nx:0,nz:-1},{k:"w",f:s.f.w,ax:r,az:a+t,bx:r,bz:l-e,nx:-1,nz:0},{k:"s",f:s.f.s,ax:r+e,az:l,bx:o-n,bz:l,nx:0,nz:1},{k:"e",f:s.f.e,ax:o,az:l-n,bx:o,bz:a+i,nx:1,nz:0}];for(let h of c)h.len=Math.hypot(h.bx-h.ax,h.bz-h.az),h.M=c2(h.f,h.len,s);return c}function Pf(s,t,e,n,i,r,a,o,l,c,h,f,u,d,p,g){let x=h.f,m=c.y0,_=c.y1;h.g&&(s.mat(x.g,0,0,1),s.wallN(t,e,n,i,m,h.gTop,r,a,o,l,u,0,d,1),m=h.gTop,m>=_-.01)||(s.mat(x.L,0,0,f),h.bays?s.wallN(t,e,n,i,m,_,r,a,o,l,p,0,g,(_-m)*h.vs):s.wallN(t,e,n,i,m,_,r,a,o,l,p,m/h.t,g,_/h.t))}function Cd(s,t,e){let n=t.seg||2,i=Lf(t);for(let a of i)a.M&&Pf(s,a.ax,a.az,a.bx,a.bz,a.nx,a.nz,a.nx,a.nz,t,a.M,e,0,a.M.g?a.M.ug1:0,0,a.M.uu1);let r=[[t.x0,t.z0,1,1,-Math.PI/2],[t.x0,t.z1,1,-1,-Math.PI],[t.x1,t.z1,-1,-1,-1.5*Math.PI],[t.x1,t.z0,-1,1,-2*Math.PI]];for(let a=0;a<4;a++){let o=t.rc[a];if(!(o>.01))continue;let l=i[a],c=i[(a+1)%4],h=l.M||c.M,f=c.M||l.M;if(!h)continue;let[u,d,p,g,x]=r[a],m=u+p*o,_=d+g*o,v=o*Math.PI/2/n,y=Math.ceil(n/2);for(let b=0;b<n;b++){let w=x-b/n*Math.PI/2,M=x-(b+1)/n*Math.PI/2,T=Math.cos(w),P=Math.sin(w),R=Math.cos(M),C=Math.sin(M),D=m+T*o,F=_+P*o,I=m+R*o,H=_+C*o;if(b<y){let G=h,B=G.g?G.ug1:0,V=G.uu1,X=b*v,$=(b+1)*v,et=G===l.M,Mt=et?B:0,Ht=et?V:0;Pf(s,D,F,I,H,T,P,R,C,t,G,e,Mt+X*G.ugpm,Mt+$*G.ugpm,Ht+X*G.uupm,Ht+$*G.uupm)}else{let G=f,B=(n-b)*v,V=(n-b-1)*v;Pf(s,D,F,I,H,T,P,R,C,t,G,e,-B*G.ugpm,-V*G.ugpm,-B*G.uupm,-V*G.uupm)}}}s.mat(t.roof).hex("#ffffff").outlineCap(Xi(t.x0,t.z0,t.x1,t.z1,t.rc,n),t.y1,6)}function Id(s,t,e,n=1/0){let i=t.M;if(!i||!i.bays||!i.meta.wins)return;let r=i.g?i.gTop:s.y0,a=1/i.vs,o=Math.ceil((Math.min(s.y1,n)-r)/a),l=Math.ceil(i.uu1),c=(t.bx-t.ax)/t.len,h=(t.bz-t.az)/t.len,f=i.meta.floors;for(let u=0;u<o;u++)for(let d of i.meta.wins){let p=r+(u+d.v0)*a,g=r+(u+d.v1)*a;if(g>s.y1-.05||g>n)continue;let x=u*f+Math.floor(d.v0*f);for(let m=0;m<l;m++){let _=m+d.u0,v=m+d.u1;if(v>i.uu1+1e-4)continue;let y=_/i.uupm,b=v/i.uupm;e(d,t.ax+c*y,t.az+h*y,t.ax+c*b,t.az+h*b,p,g,x,m)}}}var Nf=Math.PI,h2={house:1,machiya:1,warehouse:1,garden:1,shrine:1,parking:1,izakaya:1,tower:1},f2=Yt("#ff2a1a"),u2=Yt("#fff0d0");function d2(s){let t=null;for(let e of s.shells)!e.pitched&&(!t||e.y1>t.y1)&&(t=e);return t}function Ld(s){if(h2[s.type]||!s.shells.length)return;let t=d2(s);if(!t||t.y1<7.5)return;let e=new $t(s.seed^12055),n=t.rc?Math.max(t.rc[0],t.rc[1],t.rc[2],t.rc[3]):0,i=.8+Math.min(n,4)*.6,r=t.x1-t.x0,a=t.z1-t.z0,o=[],l=(c,h,f,u)=>c>=t.x0+.5&&h>=t.z0+.5&&f<=t.x1-.5&&u<=t.z1-.5&&!o.some(d=>c<d.x1+.7&&f>d.x0-.7&&h<d.z1+.7&&u>d.z0-.7);if(s.type!=="tower"&&r>6.5&&a>6.5&&e.chance(.85)){let c=e.range(2.4,Math.min(4,r*.35)),h=e.range(2.4,Math.min(3.6,a*.35)),f=e.range(2.5,3);for(let u=0;u<8;u++){let d=e.chance(.5)?t.x0+i:t.x1-i-c,p=e.chance(.5)?t.z0+i:t.z1-i-h;if(l(d,p,d+c,p+h)){o.push({kind:"hut",x0:d,z0:p,x1:d+c,z1:p+h,h:f,door:e.int(0,3),tint:e.pick(["#d0ccc4","#c8c8c4","#d8d0c4","#bfc4c8"])});break}}}if(r>5&&a>5&&e.chance(s.type==="tower"||s.type==="office"?.3:.65)){let c=e.chance(.5),h=e.range(.7,1.05),f=e.range(1.8,2.8),u=e.range(1.4,2),d=c?h*2:f,p=c?h*2:u;for(let g=0;g<10;g++){let x=e.range(t.x0+i,t.x1-i-d),m=e.range(t.z0+i,t.z1-i-p);if(l(x,m,x+d,m+p)){o.push({kind:c?"tank":"ftank",x0:x,z0:m,x1:x+d,z1:m+p,h:c?e.range(1.3,1.9):e.range(1.2,1.6),leg:e.range(.9,1.5),tint:e.pick(["#d8dcd8","#c8d0d8","#e0d8c8","#b8c8d0","#e8e8e4"])});break}}}if(o.length){s.roofKit={s:t,items:o};for(let c of o)s.cols.push({t:0,x0:c.x0,y0:t.y1,z0:c.z0,x1:c.x1,y1:t.y1+(c.kind==="hut"?c.h:c.leg+c.h),z1:c.z1,m:0})}}function Nd(s,t){let e=s.roofKit;if(!e)return;let n=e.s.y1;for(let i of e.items)if(i.kind==="hut")t.reset().mat(S.F_BLANK).hex(i.tint).box(i.x0,n,i.z0,i.x1,n+i.h,i.z1,{tile:4,topLayer:S.ROOF_CONCRETE}),t.mat(S.CONCRETE).hex("#bdb8b0").box(i.x0-.08,n+i.h,i.z0-.08,i.x1+.08,n+i.h+.12,i.z1+.08,{tile:4});else if(i.kind==="tank"){let r=(i.x0+i.x1)/2,a=(i.z0+i.z1)/2,o=(i.x1-i.x0)/2;t.reset().mat(S.METAL).hex("#5a6066").box(r-o*.75,n,a-o*.75,r+o*.75,n+i.leg,a+o*.75,{top:!1}),t.mat(S.PAINT).hex(i.tint).cyl(r,n+i.leg,a,o,o,i.h,10,1),t.cyl(r,n+i.leg+i.h,a,o,o*.25,.3,10,1)}else t.reset().mat(S.METAL).hex("#5a6066").box(i.x0+.1,n,i.z0+.1,i.x1-.1,n+i.leg,i.z1-.1,{top:!1}),t.mat(S.PANEL_GRID).hex(i.tint).box(i.x0,n+i.leg,i.z0,i.x1,n+i.leg+i.h,i.z1);t.reset()}function Dd(s,t,e=1,n="#c8c4bc"){let i=s.mb,r=t.rc||[0,0,0,0],a=t.seg||2,o=.22,l=t.y1,c=Xi(t.x0,t.z0,t.x1,t.z1,r,a),h=ci(t.x0,t.z0,t.x1,t.z1,r,a,-o);i.reset().mat(S.CONCRETE).hex(n),i.outlineWalls(c,l,l+e-.1,4),i.outlineWalls(h,l,l+e-.1,4,!0),i.hex(m2(n,1.08)).rrBand(t.x0,t.z0,t.x1,t.z1,r,a,l+e-.1,l+e,.06,4,o+.05),s.box(t.x0,l,t.z0,t.x1,l+e,t.z0+o),s.box(t.x0,l,t.z1-o,t.x1,l+e,t.z1),s.box(t.x0,l,t.z0,t.x0+o,l+e,t.z1),s.box(t.x1-o,l,t.z0,t.x1,l+e,t.z1),i.reset()}function p2(s,t,e=.25,n=1.1){let i=s.mb,r=(t.rc||[0,0,0,0]).map(c=>Math.max(0,c-e)),a=Xi(t.x0+e,t.z0+e,t.x1-e,t.z1-e,r,2);i.reset().mat(S.METAL).hex("#8a9096");let o=t.y1,l=a.length;for(let c=0;c<l;c++){let h=a[c],f=a[(c+1)%l];i.pipe(h.x,o+n,h.z,f.x,o+n,f.z,.03,5),i.pipe(h.x,o+n*.5,h.z,f.x,o+n*.5,f.z,.02,4);let u=Math.hypot(f.x-h.x,f.z-h.z),d=Math.max(1,Math.round(u/1.8));for(let p=0;p<d;p++){let g=p/d,x=h.x+(f.x-h.x)*g,m=h.z+(f.z-h.z)*g;i.pipe(x,o,m,x,o+n,m,.025,4)}}s.box(t.x0,o,t.z0,t.x1,o+n,t.z0+e+.05),s.box(t.x0,o,t.z1-e-.05,t.x1,o+n,t.z1),s.box(t.x0,o,t.z0,t.x0+e+.05,o+n,t.z1),s.box(t.x1-e-.05,o,t.z0,t.x1,o+n,t.z1),i.reset()}function m2(s,t){let e=parseInt(s.slice(1),16),n=i=>Math.max(0,Math.min(255,Math.round(i*t))).toString(16).padStart(2,"0");return"#"+n(e>>16&255)+n(e>>8&255)+n(e&255)}function Df(s,t,e,n,i,r=1,a="#e6e6e0"){s.at(t,e,n,i).mat(S.PAINT).hex(a).rbox(-.42*r,0,0,.42*r,.62*r,.3*r,.035,2,.03),s.mat(S.GRATING).hex("#8e908c").cyl(.12*r,.31*r,.302*r,.21*r,.21*r,.001,10,0),s.at(t,e,n,i).mat(S.LOUVER).hex("#d0d0ca").box(-.38*r,.08*r,.301*r,-.16*r,.54*r,.305*r,{sides:4,top:!1}),s.mat(S.METAL).hex("#3c3e40").box(-.4*r,-.04,.04,-.32*r,0,.26*r).box(.32*r,-.04,.04,.4*r,0,.26*r),s.reset()}function zd(s,t,e,n,i=1){let r=s.mb,a=e.x1-e.x0,o=e.z1-e.z0,l=e.y1;if(a<3.5||o<3.5)return;let c=t&&t.roofKit&&t.roofKit.s===e?t.roofKit:null,h=c?c.items.map(x=>({x0:x.x0,z0:x.z0,x1:x.x1,z1:x.z1})):[],f=e.rc?Math.max(e.rc[0],e.rc[1],e.rc[2],e.rc[3]):0,u=.6+Math.min(f,4)*.5,d=(x,m)=>{for(let _=0;_<8;_++){if(e.x1-e.x0-2*u<x||e.z1-e.z0-2*u<m)return null;let v=n.range(e.x0+u,e.x1-u-x),y=n.range(e.z0+u,e.z1-u-m);if(h.some(w=>v<w.x1+.4&&v+x>w.x0-.4&&y<w.z1+.4&&y+m>w.z0-.4))continue;let b={x0:v,z0:y,x1:v+x,z1:y+m};return h.push(b),b}return null};if(c)for(let x of c.items)x.kind==="hut"?x2(s,x,l,n):_2(s,x,l,n);let p=t&&(t.type==="apartment"||t.type==="apaato"||t.type==="pencil"&&(t.dt==="residential"||t.dt==="mixed"||t.dt==="oldtown")),g=Math.min(10,Math.floor(a*o/26*i)+1);for(let x=0;x<g;x++){let m=n.next();if(m<.3){let _=n.int(2,5),v=d(_*.95+.2,1.1);if(!v)continue;r.reset().mat(S.METAL).hex("#5a5e62"),r.box(v.x0,l,v.z0+.15,v.x1,l+.12,v.z0+.25).box(v.x0,l,v.z1-.25,v.x1,l+.12,v.z1-.15);for(let M=0;M<_;M++)Df(r,v.x0+.55+M*.95,l+.12,v.z0+.3,0,1.05);let b=v.z0-e.z0<e.z1-v.z1?e.z0+.4:e.z1-.4;r.mat(S.PAINT).hex("#d8d2c0");let w=v.x0+.3;r.rbox(w-.09,l,Math.min(b,v.z0),w+.09,l+.16,Math.max(b,v.z1),.03,1,.02),s.box(v.x0,l,v.z0,v.x1,l+.8,v.z1)}else if(m<.42){let _=d(1.1,1.1);if(!_)continue;let v=(_.x0+_.x1)/2,y=(_.z0+_.z1)/2;r.reset().mat(S.METAL).hex("#9aa0a4").cyl(v,l,y,.42,.42,.7,10,0),r.hex("#b8bcc0").cyl(v,l+.7,y,.5,.12,.35,10,1),r.hex("#6a6e72").cyl(v,l+.62,y,.44,.44,.08,10,0),s.box(_.x0,l,_.z0,_.x1,l+1,_.z1)}else if(m<.52){let _=n.range(2.5,Math.min(7,a-2*u-.8)),v=n.chance(.5),y=v?d(_,.7):d(.7,_);if(!y)continue;r.reset().mat(S.METAL).hex("#a8acb0");let b=n.range(.5,1);r.rbox(y.x0,l+b-.25,y.z0,y.x1,l+b+.25,y.z1,.06,2,.04);let w=v?y.x0:y.z0,M=v?y.x1:y.z1;r.hex("#6a6e72");for(let R=w+.5;R<M-.3;R+=1.5)v?r.box(R-.04,l,y.z0+.1,R+.04,l+b-.25,y.z1-.1):r.box(y.x0+.1,l,R-.04,y.x1-.1,l+b-.25,R+.04);let T=v?y.x1-.35:(y.x0+y.x1)/2,P=v?(y.z0+y.z1)/2:y.z1-.35;r.hex("#a8acb0").cyl(T,l+b,P,.22,.22,.9,8,0),r.hex("#c0c4c8").cyl(T,l+b+.9,P,.38,.05,.25,8,1),s.box(y.x0,l,y.z0,y.x1,l+b+.25,y.z1)}else if(m<.6){let _=d(1,.6);if(!_)continue;r.reset().mat(S.PAINT).hex(n.pick(["#d8d4c4","#c8ccc8","#b8bcb8"])).rbox(_.x0,l,_.z0,_.x1,l+1.4,_.z1,.05,2,.04),r.mat(S.METAL).hex("#5a5e62").box(_.x0+.05,l+1.4,_.z0-.05,_.x1-.05,l+1.46,_.z1+.05),s.box(_.x0,l,_.z0,_.x1,l+1.4,_.z1)}else if(m<.68){let _=d(.4,.4);if(!_)continue;let v=_.x0+.2,y=_.z0+.2,b=n.range(2.5,5);r.reset().mat(S.METAL).hex("#9aa0a6").pipe(v,l,y,v,l+b,y,.03,5);let w=n.next()*Nf,M=Math.cos(w),T=Math.sin(w);for(let P=0;P<2;P++){let R=l+b-.3-P*.7;r.pipe(v-M*.8,R,y-T*.8,v+M*.8,R,y+T*.8,.012,3);for(let C=-3;C<=3;C++){let D=v+M*C*.25,F=y+T*C*.25,I=.35-Math.abs(C)*.03;r.pipe(D+T*I,R,F-M*I,D-T*I,R,F+M*I,.008,3)}}for(let P of[.3,2.4,4.5])g2(r,v,l+b*.7,y,v+Math.cos(P)*1.4,l,y+Math.sin(P)*1.4)}else if(m<.74){let _=d(.8,.8);if(!_)continue;let v=(_.x0+_.x1)/2,y=(_.z0+_.z1)/2;r.reset().mat(S.PAINT).hex("#e8e8e8").pipe(v,l,y,v,l+.9,y,.04,5),r.at(v,l+.9,y,n.next()*6).cyl(0,-.02,.06,.04,.45,.2,10,1),r.reset()}else if(m<.8&&(p||n.chance(.3))){let _=n.int(2,4),v=n.int(1,2),y=d(_*1.05,v*1.8);if(!y)continue;for(let b=0;b<v;b++){let w=y.z0+b*1.8,M=w+1.6;r.reset().mat(S.METAL).hex("#8a9096"),r.box(y.x0,l,M-.06,y.x0+.06,l+.95,M).box(y.x1-.06,l,M-.06,y.x1,l+.95,M),r.box(y.x0,l,w,y.x0+.06,l+.25,w+.06).box(y.x1-.06,l,w,y.x1,l+.25,w+.06),r.mat(S.SOLAR,0,fe).white().quad(y.x0,l+.3,w,y.x1,l+.3,w,y.x1,l+1,M,y.x0,l+1,M,0,0,_,1.6),r.mat(S.METAL).hex("#4a4e52").quad(y.x1,l+.3,w,y.x0,l+.3,w,y.x0,l+1,M,y.x1,l+1,M,0,0,1,1)}s.box(y.x0,l,y.z0,y.x1,l+1,y.z1)}else if(m<.86&&p){let _=n.range(2.5,4),v=d(_,.6);if(!v)continue;let y=(v.z0+v.z1)/2;r.reset().mat(S.METAL).hex("#b0b4b8");for(let b of[v.x0,v.x1])r.pipe(b,l,y,b,l+1.8,y,.03,4),r.pipe(b,l+1.7,y-.3,b,l+1.7,y+.3,.02,4);for(let b of[-.25,.25])r.pipe(v.x0,l+1.7,y+b,v.x1,l+1.7,y+b,.012,3);Pd(r,v.x0+.2,v.x1-.2,l+1.69,y-.25,n),Pd(r,v.x0+.3,v.x1-.3,l+1.69,y+.25,n)}else if(m<.9){let _=d(n.range(1.2,2.4),n.range(1,1.8));if(!_)continue;r.reset().mat(S.CONCRETE).hex("#b8b4ac").box(_.x0,l,_.z0,_.x1,l+.3,_.z1,{top:!1}),r.mat(S.F_GLASS_DARK,0,fe).hex("#8aa0b0");let v=(_.x0+_.x1)/2;r.quad(_.x0,l+.3,_.z1,_.x1,l+.3,_.z1,_.x1,l+.6,(_.z0+_.z1)/2,_.x0,l+.6,(_.z0+_.z1)/2,0,0,.3,.3),r.quad(_.x1,l+.3,_.z0,_.x0,l+.3,_.z0,_.x0,l+.6,(_.z0+_.z1)/2,_.x1,l+.6,(_.z0+_.z1)/2,0,0,.3,.3),s.box(_.x0,l,_.z0,_.x1,l+.6,_.z1)}else if(m<.95&&t&&(t.type==="commercial"||t.type==="office"||t.type==="dept"||t.type==="hotel")){let _=d(n.range(2,4),n.range(.9,1.4));if(!_)continue;r.reset().mat(S.WOOD).hex("#8a6a48").rbox(_.x0,l,_.z0,_.x1,l+.5,_.z1,.06,2,.04),r.mat(S.DIRT).hex("#5a4a38").flat(_.x0+.08,_.z0+.08,_.x1-.08,_.z1-.08,l+.45,2),r.mat(S.FOLIAGE,0,Sn);for(let v=_.x0+.4;v<_.x1-.2;v+=n.range(.5,.8))r.hex(n.pick(["#4a7a3a","#5a8a42","#3a6a32"])).blob(v,l+.75,(_.z0+_.z1)/2,.4,.35,.35,6,4,.25,v*31|0);s.box(_.x0,l,_.z0,_.x1,l+.5,_.z1)}else{let _=d(.3,.3);if(!_)continue;r.reset().mat(S.METAL).hex("#4a4e52").cyl(_.x0+.15,l,_.z0+.15,.08,.08,.5,6,1),r.hex("#6a6e72").cyl(_.x0+.15,l+.5,_.z0+.15,.12,.12,.08,6,1)}}if(l>45){let x=e.rc||[0,0,0,0],m=[[e.x0,e.z0,1,1],[e.x0,e.z1,1,-1],[e.x1,e.z1,-1,-1],[e.x1,e.z0,-1,1]];for(let _=0;_<4;_++){let v=.4+x[_]*.32,y=m[_][0]+m[_][2]*v,b=m[_][1]+m[_][3]*v;r.reset().mat(S.METAL).hex("#5a5e62").cyl(y,l+1,b,.06,.06,.5,6,0),r.mat(S.WHITE,4,Oe).hex("#ff3020").cyl(y,l+1.5,b,.14,.14,.18,8,1),s.gb.halo(y,l+1.6,b,1.6,f2,.9,0,!0)}}if(l>20&&n.chance(.6)){let x=e.x0+1.2+n.next()*Math.max(.1,a-2.4),m=e.z0+1.2+n.next()*Math.max(.1,o-2.4);r.reset().mat(S.METAL).hex("#c0c4c8").pipe(x,l,m,x,l+3.5,m,.025,4),r.blob(x,l+3.55,m,.06,.06,.06,6,3,0,1)}t&&t.shells.includes(e)&&!e.hasParapet&&e.y1>6&&!e.pitched&&p2(s,e),r.reset()}function g2(s,t,e,n,i,r,a){s.mat(S.METAL).hex("#4a4a4a").pipe(t,e,n,i,r,a,.006,3)}function Pd(s,t,e,n,i,r){s.mat(S.WHITE,0,Sn);for(let a=t;a<e-.2;a+=r.range(.35,.6)){if(r.chance(.25))continue;let o=r.range(.25,.5),l=r.range(.35,.8);s.hex(r.pick(["#f4f4f0","#e8e0d0","#9ab8d8","#d88a8a","#f0e090","#a8c8a0","#606870","#f0c0d0"])),s.quad(a,n-l,i,a+o,n-l,i,a+o,n,i,a,n,i,0,0,1,1),s.quad(a+o,n-l,i,a,n-l,i,a,n,i,a+o,n,i,0,0,1,1)}}function x2(s,t,e,n){let i=s.mb,r=(t.x0+t.x1)/2,a=(t.z0+t.z1)/2,o=t.door,l=.9,c=2,h,f,u,d,p,g,x=0,m=0;o===0?(h=r-l/2,u=r+l/2,f=t.z0-.04,d=t.z0,m=-1):o===1?(h=r-l/2,u=r+l/2,f=t.z1,d=t.z1+.04,m=1):o===2?(f=a-l/2,d=a+l/2,h=t.x0-.04,u=t.x0,x=-1):(f=a-l/2,d=a+l/2,h=t.x1,u=t.x1+.04,x=1),i.reset().mat(S.DOOR_STEEL).hex(n.pick(["#9aa0a6","#7a8a96","#8a7a6a","#a8a090"])).box(h,e,f,u,e+c,d),i.mat(S.METAL).hex("#4a4e52").box(Math.min(h,u)-.06,e+c,Math.min(f,d)-(m?0:.06),Math.max(h,u)+.06,e+c+.08,Math.max(f,d)+(m?0:.06)),p=(h+u)/2+x*.12,g=(f+d)/2+m*.12,i.mat(S.WHITE,2.4,0,.1).hex("#fff4dc").box(p-.12,e+c+.25,g-.12,p+.12,e+c+.4,g+.12),s.light(p+x*.4,e+c+.2,g+m*.4,u2,.9,5,.1,{pool:1.6,groundY:e+.01,halo:.25,haloI:.5});let _=o===3?t.x0-.25:o===2?t.x1+.25:r+(t.x1-t.x0)*.25,v=o===1?t.z0-.25:o===0?t.z1+.25:a+(t.z1-t.z0)*.25;Fd(i,_,e,v,e+t.h+1,o<=1?0:Nf/2),i.reset().mat(S.METAL).hex("#8a9096").cyl(t.x0+.4,e+t.h+.12,t.z0+.4,.07,.07,.8,6,1),n.chance(.5)&&i.pipe(t.x1-.3,e+t.h+.12,t.z1-.3,t.x1-.3,e+t.h+2.2,t.z1-.3,.02,4),i.reset()}function _2(s,t,e,n){let i=s.mb;i.reset().mat(S.METAL).hex("#5a6066");let r=.12,a=[[t.x0+r,t.z0+r],[t.x1-r,t.z0+r],[t.x1-r,t.z1-r],[t.x0+r,t.z1-r]];for(let c=0;c<4;c++){let h=a[c],f=a[(c+1)%4];i.box(h[0]-.05,e,h[1]-.05,h[0]+.05,e+t.leg,h[1]+.05),i.beam(h[0],e+.15,h[1],f[0],e+t.leg-.1,f[1],.04,.04),i.beam(h[0],e+t.leg-.05,h[1],f[0],e+t.leg-.05,f[1],.07,.07)}Fd(i,t.x1+.22,e,(t.z0+t.z1)/2,e+t.leg+t.h+.3,Nf/2),i.reset().mat(S.METAL).hex("#8a9aa6");let o=t.x0+.3,l=t.z1+.15;i.pipeLine([[o,e+t.leg+.2,l-.15],[o,e+t.leg+.2,l],[o,e+.15,l],[o-1.2,e+.15,l]],.05,6),i.reset()}function Fd(s,t,e,n,i,r,a=.45){let o=Math.cos(r),l=Math.sin(r),c=t-o*a/2,h=n+l*a/2,f=t+o*a/2,u=n-l*a/2;s.reset().mat(S.METAL).hex("#7a8086"),s.pipe(c,e,h,c,i,h,.025,4).pipe(f,e,u,f,i,u,.025,4);for(let d=e+.3;d<i-.1;d+=.3)s.pipe(c,d,h,f,d,u,.015,3)}var wn=Math.PI,v2=["F_TILE_WHITE","F_TILE_BEIGE","F_TILE_GREY","F_TILE_BROWN","F_TILE_PINK","F_PANEL_GREEN"],zf=["F_COMMERCIAL","F_COMMERCIAL","F_KARAOKE","F_TILE_WHITE","F_TILE_GREY","F_GLASS_DARK","F_TILE_BEIGE"],y2=["F_OFFICE_PUNCH","F_OFFICE_RIBBON","F_OFFICE_GRID","F_TILE_BEIGE","F_PANEL_GREEN","F_GLASS_SILVER"],M2=["F_GLASS_BLUE","F_GLASS_TEAL","F_GLASS_DARK","F_GLASS_SILVER","F_OFFICE_GRID","F_OFFICE_RIBBON"],Wd=["#ff3b6b","#ff8a1f","#ffd21f","#3bff9a","#29d8ff","#4f7bff","#c44fff","#ff4fd8","#ffffff"];function Ki(s,t){return S[s.pick(t)]}function Od(s,t,e=t,n=t,i=t){return{x0:s.x0+t,z0:s.z0+e,x1:s.x1-n,z1:s.z1-i}}function hi(s,t,e,n,i){let r={x0:s.x0,z0:s.z0,x1:s.x1,z1:s.z1};return t==="s"?(r.z1-=e,r.z0+=i,r.x0+=n,r.x1-=n):t==="n"?(r.z0+=e,r.z1-=i,r.x0+=n,r.x1-=n):t==="e"?(r.x1-=e,r.x0+=i,r.z0+=n,r.z1-=n):(r.x0+=e,r.x1-=i,r.z0+=n,r.z1-=n),r}var Vd={n:"s",s:"n",e:"w",w:"e"};function Xd(s,t,e){let n=s.dtype,i=s.x1-s.x0,r=s.z1-s.z0,a=s.front==="n"||s.front==="s"?i:r,o=s.front==="n"||s.front==="s"?r:i,l=i*r,c=t.stations.some(p=>Math.hypot(p.x-(s.x0+s.x1)/2,p.z-(s.z0+s.z1)/2)<220),h=s.block.edges[s.front].kind,f,u=e.next();s.interior&&l<140?f=e.chance(.5)?"parking":"garden":n==="towers"?f=l>1100?u<.75?"tower":"office":l>300?"office":"pencil":n==="office"?f=l>1200&&u<.35?"tower":l>280?"office":u<.7?"pencil":"apartment":n==="neon"||n==="entertainment"?s.corner&&u<.12&&l>120?f="konbini":l>900&&u<.5?f="dept":n==="entertainment"&&u<.18?f="hotel":a<7&&o<14?f="izakaya":u<.06?f="parking":f=a>13?"commercial":"pencil":n==="upscale"?l>700&&u<.45?f="dept":u<.15?f="office":f="commercial":n==="mixed"?s.corner&&u<.15&&l>120?f="konbini":u<.3?f="pencil":u<.55?f="apartment":u<.66?f=l>250?"office":"pencil":u<.74?f="apaato":u<.82?f="izakaya":u<.88?f="parking":f="house":n==="residential"?s.corner&&u<.08&&l>140&&h!=="alley"?f="konbini":u<.48?f="house":u<.66?f="apaato":u<.84?f="apartment":u<.9?f="parking":u<.93?f="shrine":u<.97?f="izakaya":f="garden":n==="oldtown"?u<.5?f="machiya":u<.68?f="izakaya":u<.84?f="house":u<.9?f="apaato":u<.94?f="shrine":f="apartment":n==="harbor"?f=u<.65?"warehouse":u<.85?"office":"parking":f="house",(f==="apartment"||f==="apaato")&&(a<9||o<9)&&(f=a<8?"izakaya":"pencil"),f==="house"&&(a<6||o<7)&&(f="izakaya"),f==="konbini"&&(a<10||o<9)&&(f="pencil"),f==="tower"&&(a<26||o<26)&&(f="office"),(f==="pencil"||f==="izakaya"||f==="machiya")&&(a<4||o<5)&&(f="garden");let d={type:f,lot:s,front:s.front,d:s.d,dt:n,seed:Math.floor(e.next()*1e9),shells:[],cols:[],occ:e.range(.35,1),screens:[],farSigns:[],nearStation:c};Yd[f](d,s,e,t),Rd(d,new $t(d.seed^20907)),Ld(d);for(let p of d.shells)p.noCol||d.cols.push({t:0,x0:p.x0,y0:p.y0,z0:p.z0,x1:p.x1,y1:p.y1+(p.roofH||0)*.6,z1:p.z1,m:0});return d.h=d.shells.reduce((p,g)=>Math.max(p,g.y1+(g.roofH||0)),0),d.fp=d.fp||{x0:s.x0,z0:s.z0,x1:s.x1,z1:s.z1},d}function Mi(s,t,e,n={}){let i=s.lot,r={};for(let a of["n","e","s","w"]){let o=i.touch&&i.touch[a],l=a===t,c=l?e:o?n.side??e:n.blank??(n.allSides?e:S.F_BLANK);a===Vd[t]&&!o&&(c=n.back??(n.allSides?e:S.F_BLANK)),r[a]={L:c,g:(l||o&&n.groundSides)&&n.g!==void 0?n.g:n.gAll!==void 0?n.gAll:-1,gh:n.gh||4,bay:n.bay||3.4,fh:n.fh||3.3}}return r}function We(s,t,e,n,i,r=S.ROOF_CONCRETE,a={}){let o={x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1,y0:e,y1:n,f:i,roof:r,...a};return s.shells.push(o),o}function Ud(s,t,e,n,i,r,a,o){let l=new $t(s.seed^61925),c=jt.forRect(e,t.front),h=t.touch||{},f={s:["w","e"],n:["e","w"],e:["s","n"],w:["n","s"]}[t.front],u=h[f[1]]?"r":h[f[0]]?"l":null,d=2.5,p=4.8;if(!u||!t.corner||c.W<7||c.D<11||a<3||!l.chance(.4)){We(s,e,0,n,o);return}We(s,c.rect(0,-(c.D-p),c.W,0),0,n,o);let g=u==="r"?0:d,x=u==="r"?c.W-d:c.W;We(s,c.rect(g,-c.D,x,-(c.D-p)),0,n,o),s.fireStair={side:u,sw:d,sd:p,gh:i,fh:r,floors:a,xa:u==="r"?c.W-d:0,xb:u==="r"?c.W:d,col:l.pick(["#4a5048","#5a4a3a","#6a6e72","#3a4a5a","#7a3a2a"])}}var Yd={pencil(s,t,e){let n=s.dt==="entertainment"||s.dt==="neon",i=s.dt==="mixed"?e.int(3,7):s.dt==="office"||s.dt==="towers"?e.int(5,11):e.int(4,n?10:8)+(s.nearStation?e.int(0,3):0),r=3.3,a=4,o=hi(t,t.front,e.range(0,.6),.25,.3);s.fp=o,s.floors=i,s.fh=r;let l=n?Ki(e,zf):Ki(e,v2.concat(zf)),c=n?S[e.pick(["G_SHOP","G_RESTAURANT","G_RESTAURANT","G_SHOP","G_SHUTTER"])]:S[e.pick(["G_SHOP","G_RESTAURANT","G_SHUTTER","G_APT_ENTRANCE"])],h=a+(i-1)*r;Ud(s,t,o,h,a,r,i,Mi(s,t.front,l,{g:c,gh:a,fh:r,bay:3.2,groundSides:!0})),s.signage=n?1:s.d.P.signs,vc(s,e,h)},hotel(s,t,e){Yd.pencil(s,t,e),s.hotel=!0,s.shells[0].f[t.front].L=S.F_KARAOKE},commercial(s,t,e){let n=s.dt==="upscale",i=n?e.int(6,11):e.int(5,9)+(s.nearStation?e.int(0,3):0),r=n?3.8:3.4,a=n?5:4.2,o=hi(t,t.front,n?0:e.range(0,.5),.3,.3);s.fp=o,s.floors=i,s.fh=r;let l=n?Ki(e,["F_GLASS_SILVER","F_GLASS_DARK","F_PANEL_GREEN","F_TILE_WHITE","F_OFFICE_RIBBON","F_GLASS_TEAL"]):Ki(e,zf),c=n?S.G_LOBBY:S[e.pick(["G_SHOP","G_RESTAURANT","G_SHOP"])],h=a+(i-1)*r;n?We(s,o,0,h,Mi(s,t.front,l,{g:c,gh:a,fh:r,bay:4,groundSides:!0})):Ud(s,t,o,h,a,r,i,Mi(s,t.front,l,{g:c,gh:a,fh:r,bay:3.4,groundSides:!0})),s.signage=n?.5:1,vc(s,e,h)},dept(s,t,e){let n=e.int(7,10),i=4.2,r=5.5,a=hi(t,t.front,.5,.5,.5);s.fp=a,s.floors=n,s.fh=i;let o=Ki(e,["F_BLANK","F_PANEL_GREEN","F_TILE_WHITE","F_GLASS_SILVER","F_TILE_BEIGE"]),l=r+(n-1)*i;We(s,a,0,l,Mi(s,t.front,o,{g:S.G_LOBBY,gh:r,fh:i,bay:4.2,groundSides:!0,side:o})),s.signage=1,vc(s,e,l,!0)},office(s,t,e){let n=s.dt==="towers"?e.int(10,22):s.dt==="harbor"?e.int(4,9):e.int(7,16)+(s.nearStation?e.int(0,5):0),i=3.8,r=5,a=hi(t,t.front,e.range(1,3),.8,.8);s.fp=a,s.floors=n,s.fh=i;let o=Ki(e,y2),l=r+(n-1)*i,c=Mi(s,t.front,o,{g:S.G_LOBBY,gh:r,fh:i,bay:3.2,allSides:!0});if(e.chance(.35)&&n>9){let h=r+(n-e.int(2,4))*i;We(s,a,0,h,c);let f=Od(a,Math.min(3,(a.x1-a.x0)*.12),Math.min(3,(a.z1-a.z0)*.12));We(s,f,h,l,Mi(s,t.front,o,{gh:0,fh:i,bay:3.2,allSides:!0}))}else We(s,a,0,l,c);s.signage=.3,s.company=e.chance(.55),s.plaza=!0},tower(s,t,e){let n=s.dt==="towers"?e.int(28,58):e.int(24,42),i=4,r=hi(t,t.front,3,2,2);s.fp=r,s.floors=n,s.fh=i;let a=Ki(e,M2),o=e.int(3,5),l=5.5+(o-1)*i;We(s,r,0,l,Mi(s,t.front,Ki(e,["F_GLASS_DARK","F_OFFICE_GRID","F_TILE_BEIGE","F_GLASS_SILVER"]),{g:S.G_LOBBY,gh:5.5,fh:i,bay:3.6,allSides:!0,groundSides:!0}));let c=r.x1-r.x0,h=r.z1-r.z0,f=Math.min(c-6,e.range(24,42)),u=Math.min(h-6,e.range(24,42)),d=(r.x0+r.x1)/2+e.range(-1,1)*(c-f)*.25,p=(r.z0+r.z1)/2+e.range(-1,1)*(h-u)*.25,g={x0:d-f/2,x1:d+f/2,z0:p-u/2,z1:p+u/2},x=l+(n-o)*i,m=Mi(s,t.front,a,{gh:0,fh:i,bay:3.2,allSides:!0});if(e.chance(.4)){let _=l+Math.floor((n-o)*e.range(.55,.75))*i;We(s,g,l,_,m);let v=Od(g,f*.12,u*.12);We(s,v,_,x,Mi(s,t.front,a,{gh:0,fh:i,bay:3.2,allSides:!0})),s.crown=v}else We(s,g,l,x,m),s.crown=g;s.top=x,s.helipad=e.chance(.4),s.company=e.chance(.4),s.plaza=!0,s.avLights=!0},apartment(s,t,e){let n=s.dt==="residential"?e.int(3,6):s.dt==="oldtown"?e.int(3,5):e.int(4,10),i=3,r=hi(t,t.front,e.range(.8,2),.6,.4);s.fp=r,s.floors=n,s.fh=i;let a=jt.forRect(r,t.front);s.frame={W:a.W,D:a.D},s.corrFront=e.chance(.75);let o=1.5,l=1.1,c=n*i,h=a.W,f=a.D,u=h>12?2.6:0;s.stairW=u;let d=s.corrFront,p=d?-o:-0,g=d?-f+l:-f+o,x=d?p:-l,m=d?p:x,_=g,v=d?S.F_APT_CORRIDOR:S.F_APT_BALCONY,y=d?S.F_APT_BALCONY:S.F_APT_CORRIDOR,b=e.pick(["#ffffff","#f4ece0","#e8e8ee","#efe4dc","#e0e4e0"]);s.tint=b;let w=(C,D,F,I)=>a.rect(C,D,F,I),M={L:S.F_APT_PLAIN,g:-1,gh:0,bay:3,fh:i},T={L:v,g:-1,gh:0,bay:3,fh:i},P={L:y,g:-1,gh:0,bay:3,fh:i},R=C=>Oa(t.front,C,P,M,M);u>0&&d?(We(s,w(0,_,h-u,m),0,c,R(T),S.ROOF_CONCRETE,{tint:b}),We(s,w(h-u,_,h,-o-3.6),0,c,R(M),S.ROOF_CONCRETE,{tint:b})):We(s,w(0,_,h,m),0,c,R(T),S.ROOF_CONCRETE,{tint:b}),s.local={corr:o,bal:l,zf:m,zb:_}},apaato(s,t,e){let i=hi(t,t.front,e.range(1.4,2.2),.5,.6);s.fp=i,s.floors=2,s.fh=2.8;let r=jt.forRect(i,t.front),a=r.W,o=r.D;s.frame={W:a,D:o};let l=e.pick(["#e8dcc8","#f0ece4","#d8cfc0","#e6e0d0","#c8b8a0","#dfe4e8"]);s.tint=l;let c={L:S.F_APT_CORRIDOR,g:-1,gh:0,bay:3,fh:2.8},h={L:S.F_HOUSE_BEIGE,g:-1,gh:0,bay:3,fh:2.8},f={L:S.F_HOUSE_WHITE,g:-1,gh:0,bay:3,fh:2.8};We(s,r.rect(0,-o,a,-1.3),0,2.8*2,Oa(t.front,c,f,h,h),S.ROOF_METAL,{tint:l,roofH:0}),s.local={corr:1.3}},house(s,t,e){let i=t.x1-t.x0,r=t.z1-t.z0,a=hi(t,t.front,e.range(1.2,2.5),Math.min(.9,i*.08),Math.min(1.2,r*.1)),o=jt.forRect(a,t.front),l=Math.min(o.W,e.range(7,11)),c=Math.min(o.D,e.range(7,11)),h=e.range(0,o.W-l),f=o.rect(h,-c,h+l,0);s.fp=f,s.floors=2,s.fh=2.8;let d={L:S[e.pick(["F_HOUSE_WHITE","F_HOUSE_BEIGE","F_HOUSE_WHITE","F_HOUSE_DARK","F_HOUSE_BEIGE"])],g:-1,gh:0,bay:3.5,fh:2.8},p=S[e.pick(["ROOF_TILE_GREY","ROOF_TILE_BLUE","ROOF_TILE_BROWN","ROOF_TILE_GREY","ROOF_METAL"])],g=e.pick(["#ffffff","#f8f0e4","#eef0f2","#f4e8d8","#e8eef0"]),x=e.range(1.6,2.6);We(s,f,0,2.8*2,{n:d,e:d,s:d,w:d},p,{pitched:e.chance(.55)?"hip":"gable",roofH:x,tint:g}),s.wallRect={x0:t.x0+.2,z0:t.z0+.2,x1:t.x1-.2,z1:t.z1-.2},s.yard=!0},machiya(s,t,e){let i=hi(t,t.front,e.range(.2,.8),.15,.5);s.fp=i,s.floors=2,s.fh=3;let r={L:S.F_WOOD_MACHIYA,g:S.G_WOODSHOP,gh:3.2,bay:3,fh:3},a={L:S.F_HOUSE_BEIGE,g:-1,gh:0,bay:3,fh:3};We(s,i,0,3.2+3,Oa(t.front,r,a,a,a),S.ROOF_TILE_GREY,{pitched:"gableFront",roofH:e.range(1.6,2.2),tint:"#ffffff"}),s.lanterns=!0},izakaya(s,t,e){let i=hi(t,t.front,e.range(0,.4),.15,.3);s.fp=i,s.floors=e.int(2,3),s.fh=3;let r=Ki(e,["F_TILE_BROWN","F_TILE_GREY","F_HOUSE_DARK","F_WOOD_MACHIYA","F_TILE_WHITE","F_COMMERCIAL"]),a=S[e.pick(["G_RESTAURANT","G_WOODSHOP","G_RESTAURANT"])],o=3.4+(s.floors-1)*3;We(s,i,0,o,Mi(s,t.front,r,{g:a,gh:3.4,fh:3,bay:3,groundSides:!0})),s.lanterns=!0,s.signage=.8,vc(s,e,o,!1,!0)},konbini(s,t,e){let n=jt.forRect(t,t.front),i=Math.min(n.W-.6,20),r=Math.min(n.D-.6,15),a=n.D-r>7,o=n.rect((n.W-i)/2,-n.D+.3,(n.W+i)/2,-n.D+.3+r);s.fp=o,s.floors=1,s.fh=4.5;let l=e.pick(ic);s.konbini=l;let c={L:S.G_KONBINI,g:-1,gh:0,bay:4,fh:4.5},h={L:S.PAINT,g:-1,gh:0,bay:4,fh:4.5};We(s,o,0,4.5,Oa(t.front,c,h,h,h),S.ROOF_CONCRETE,{tint:"#f4f4f4"}),s.park=a},warehouse(s,t,e){let n=hi(t,t.front,e.range(4,10),2,2);s.fp=n,s.floors=1,s.fh=10;let i=e.range(9,15),r={L:S.CORRUGATED,g:S.G_GARAGE,gh:5,bay:6,fh:5},a={L:S.CORRUGATED,g:-1,gh:0,bay:6,fh:5},o=e.pick(["#d0d8dc","#c8b8a0","#a8b8c8","#d8d0c0","#b0c0b8"]);We(s,n,0,i,Oa(t.front,r,a,a,a),S.ROOF_METAL,{tint:o}),s.containers=e.chance(.6)},parking(s,t,e){s.fp={x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1},s.floors=0,s.parking=!0},garden(s,t,e){s.fp={x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1},s.floors=0,s.garden=!0},shrine(s,t,e){s.fp={x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1},s.floors=0,s.shrine=!0}};function Oa(s,t,e,n,i){switch(s){case"s":return{s:t,n:e,w:n,e:i};case"n":return{n:t,s:e,e:n,w:i};case"e":return{e:t,w:e,s:n,n:i};default:return{w:t,e,n,s:i}}}function vc(s,t,e,n=!1,i=!1){let r=s.signage||0,a=jt.forRect(s.fp,s.front);if(s.F=a,!i&&t.chance(.75*r)&&e>9){let o=Math.min(e-.5,4.5+t.range(6,18)),l=t.chance(.5)?.6:a.W-.6;s.farSigns.push({kind:"vsign",x:l,z:0,y0:4.4,y1:o,w:n?2.2:t.range(1.1,1.6),out:n?1.8:1.3,e:t.next(),col:t.pick(Wd)})}if(!i&&t.chance((n?.7:.35)*r)&&a.W>6){let o=Math.min(a.W-1,n?16:t.range(6,11));s.farSigns.push({kind:"roof",x:a.W/2,z:-1.5,y0:e+1.2,w:o,hgt:o*.5,e:t.next()})}if(t.chance(.85*r)){let o=Math.min(s.floors-1,t.int(1,6));for(let l=0;l<o;l++){if(t.chance(.3))continue;let c=4.4+l*(s.fh||3.3)+.5;if(c+1>e)break;s.farSigns.push({kind:"hsign",x:a.W/2,z:.12,y0:c,w:Math.min(a.W-1,t.range(3,7)),hgt:t.range(.8,1.2),e:t.next()})}}if(n&&t.chance(.6)){let o=Math.min(a.W-2,t.range(10,18));s.screens.push({F:a,x:a.W/2,y0:Math.max(6,e*.45),w:o,h:o*.56})}}function qd(s,t){for(let e of s.shells){let n=e.tint||"#ffffff";t.reset().hex(n);let i=s.occ;if(e.rc&&!e.pitched){Cd(t,e,i);continue}if(yc(t,e.x1,e.z0,e.x0,e.z0,e,e.f.n,i),yc(t,e.x1,e.z1,e.x1,e.z0,e,e.f.e,i),yc(t,e.x0,e.z1,e.x1,e.z1,e,e.f.s,i),yc(t,e.x0,e.z0,e.x0,e.z1,e,e.f.w,i),e.pitched){t.mat(e.roof).hex("#ffffff");let r=e.x1-e.x0,a=e.z1-e.z0;e.pitched==="hip"?t.hipRoof(e.x0,e.z0,e.x1,e.z1,e.y1,e.roofH,.5,2.5):e.pitched==="gableFront"?t.gableRoof(e.x0,e.z0,e.x1,e.z1,e.y1,e.roofH,s.front==="n"||s.front==="s",.6,2.5,S.F_BLANK_DARK):t.gableRoof(e.x0,e.z0,e.x1,e.z1,e.y1,e.roofH,r>a,.5,2.5,e.f.n.L)}else t.mat(e.roof).hex("#ffffff").flat(e.x0,e.z0,e.x1,e.z1,e.y1,6)}Nd(s,t)}function yc(s,t,e,n,i,r,a,o){if(!a)return;let l=Math.hypot(n-t,i-e);if(l<.05)return;let c=r.y0,h=r.y1;if(a.g>=0&&a.gh>0){let u=ai[a.g],d=Math.max(1,Math.round(l/4));if(s.mat(a.g,0,0,1),s.wall(t,e,n,i,c,Math.min(h,c+a.gh),0,0,d/(u.bays||1),1),c+=a.gh,c>=h-.01)return}let f=ai[a.L];if(s.mat(a.L,0,0,o),f.bays){let u=Math.max(1,Math.round(l/a.bay)),d=(h-c)/(a.fh*f.floors);s.wall(t,e,n,i,c,h,0,0,u/f.bays,d)}else{let u=f.tile||4;s.wall(t,e,n,i,c,h,0,c/u,l/u,h/u)}}function Kd(s,t,e){if(!s.farSigns.length)return;let n=s.F,i=new $t(s.seed+77);for(let r of s.farSigns){let a=i.range(.05,.6);if(r.kind==="vsign"){let o=kt.vsign,l=o[Math.floor(r.e*o.length)],c=r.y1-r.y0,h=Math.min(r.w,c/4.2);n.use(t).mat(0,3,0,a).white(),t.sign(r.x,r.y0,r.out/2+.15,r.out,c,wn/2,l,!0,!1),n.use(e).mat(S.METAL).hex("#2a2a2e"),e.box(r.x-.08,r.y0-.1,0,r.x+.08,r.y1+.1,.2),e.box(r.x-.12,r.y0-.25,.1,r.x+.12,r.y0,r.out+.25),e.box(r.x-.12,r.y1,.1,r.x+.12,r.y1+.25,r.out+.25)}else if(r.kind==="roof"){let o=kt.billboard[Math.floor(r.e*kt.billboard.length)];n.use(t).mat(0,1.6,0,a).white(),t.sign(r.x,r.y0,r.z,r.w,r.hgt,0,o,!1),n.use(e).mat(S.METAL).hex("#4a4c50"),e.box(r.x-r.w/2-.1,r.y0-.2,r.z-.25,r.x+r.w/2+.1,r.y0+r.hgt+.2,r.z-.02);for(let l=0;l<=3;l++){let c=r.x-r.w/2+r.w*l/3;e.box(c-.1,r.y0-1.3,r.z-1.6,c+.1,r.y0+r.hgt,r.z-1.4),e.beam(c,r.y0-1.2,r.z-1.5,c,r.y0+r.hgt*.8,r.z-.3,.08,.08)}e.beam(r.x-r.w/2,r.y0-.4,r.z-1.5,r.x+r.w/2,r.y0-.4,r.z-1.5,.12,.12)}else if(r.kind==="hsign"){let o=kt.hsign[Math.floor(r.e*kt.hsign.length)],l=Math.min(r.w,r.hgt*o.aspect);n.use(t).mat(0,2.2,0,a).white(),t.sign(r.x,r.y0,r.z,l,l/o.aspect,0,o,!1),n.use(e).mat(S.METAL).hex("#202024"),e.box(r.x-l/2-.08,r.y0-.08,0,r.x+l/2+.08,r.y0+l/o.aspect+.08,r.z-.01)}}e.reset(),t.reset()}function Zd(s,t){let e=new $t(s.seed);t.rng=e,t.curB=s;let n=Jd[s.type];if(n&&n(s,t,e),s.farSigns.length&&s.F){let i=s.F;for(let r of s.farSigns){let a=Yt(r.col||e.pick(Wd));if(r.kind==="vsign")i.light(t,r.x,(r.y0+r.y1)/2,r.out/2+.2,a,2.6,12,.3,{pool:3.5,halo:0,poolI:.35,groundY:.18}),t.gb.wallPool(i.wx(r.x,.02),(r.y0+r.y1)/2,i.wz(r.x,.02),Math.sin(i.yaw),Math.cos(i.yaw),3.2,r.y1-r.y0+2,a,.18,.3);else if(r.kind==="roof"){for(let o=0;o<3;o++){let l=r.x-r.w/2+r.w*(o+.5)/3;i.use(t.mb).mat(S.WHITE,2.5,0,.3).hex("#fff2d0").box(l-.15,r.y0-.9,r.z+.6,l+.15,r.y0-.7,r.z+.9)}t.mb.reset()}}}}function zs(s,t,e=1,n="#c8c4bc"){Dd(s,t,e,n),t.hasParapet=!0}function Fs(s,t,e,n=1){zd(s,s.curB,t,e,n)}function Bd(s,t,e,n,i){let r=jt.forRect(e,t.front),a=s.mb;for(let o=0;o<i;o++){let l=n.chance(.5),c=-n.range(1.2,Math.max(1.3,r.D-1.2)),h=n.range(3.5,Math.max(4,e.y1-2)),f=l?0:r.W,u=r.yaw+(l?-wn/2:wn/2),d=r.wx(f,c),p=r.wz(f,c);Df(a,d,h,p,u),a.at(d,h,p,u).mat(S.METAL).hex("#6a6e72"),a.box(-.36,-.06,0,-.3,0,.34).box(.3,-.06,0,.36,0,.34),a.beam(-.33,-.45,.01,-.33,-.04,.32,.04,.04).beam(.33,-.45,.01,.33,-.04,.32,.04,.04),a.mat(S.PAINT).hex("#ddd6c4"),a.box(.46,.1,0,.58,.3,.1).box(.48,.3-h,0,.58,.3,.09),a.reset()}}function b2(s,t,e,n,i,r,a){let o=s.mb;t.use(o).mat(S.PAINT).hex(a),o.quad(e,i,0,n,i,0,n,i-.5,r,e,i-.5,r,0,0,1,1),o.quad(n,i,0,e,i,0,e,i-.5,r,n,i-.5,r,0,0,1,1),o.box(e,i-.8,r-.02,n,i-.5,r,{top:!1}),o.reset()}function Ua(s,t,e,n,i=4){let r=e.W;if(r<3)return;let a=kt.hsign[Math.floor(n.next()*kt.hsign.length)],o=Math.min(r-.4,(i-3.2)*a.aspect*1.4,8),l=o/a.aspect;e.use(s.sb).mat(0,2,0,n.range(0,.4)).white().sign(r/2,i-l-.15,.06,o,l,0,a,!1),s.sb.reset(),n.chance(.55)&&b2(s,e,.2,r-.2,i-l-.25,1.2,n.pick(["#c8282a","#1f5aa8","#2a7a3a","#e8e0d0","#d8a020","#3a3a3a","#a0522d"]));let c=Yt(n.pick(["#fff0dc","#ffe8c0","#ffffff"]));e.light(s,r/2,2.4,.8,c,2.2,8,0,{pool:Math.min(5,r*.45),halo:0,poolI:.55,pz:0,sx:1.3,sz:.8}),e.use(s.mb).mat(S.CONCRETE).hex("#9a9890").box(.3,0,0,r-.3,.12,.6),s.mb.reset()}function kd(s,t,e,n,i,r,a){let o=Math.max(1,Math.floor((n-e)/1.6));for(let l=0;l<o;l++){let c=e+(n-e)*(l+.5)/o;Un(s,t.wx(c,.45),i,t.wz(c,.45),a,r.range(.8,1.1))}t.use(s.mb).mat(S.WOOD).hex("#3a2818").box(e,i+.7,.4,n,i+.78,.5),s.mb.reset()}var Jd={pencil(s,t,e){let n=s.shells[0],i=jt.forRect(s.fp,s.front);if(n.y1>9&&zs(t,n),Fs(t,n,e),Bd(t,s,n,e,e.int(1,4)),Ua(t,s,i,e,4),s.lot.corner&&Ua(t,s,jt.forRect(s.fireStair?n:s.fp,Hd(s)),e,4),s.fireStair&&Gd(t,s),e.chance(.4)&&Rf(t,i.wx(.4,1.2),i.wz(.4,1.2),i.yaw),e.chance(.25)&&ds(t,i.wx(i.W-.6,.85),i.wz(i.W-.6,.85),i.yaw,e.int(1,2)),e.chance(.5)){let r=kt.vsign[Math.floor(e.next()*kt.vsign.length)];i.use(t.sb).mat(0,2.2,0,.2).white().sign(i.W*.75,.1,1,.4,1.3,0,r,!0,!1),t.sb.reset()}if(s.hotel){i.use(t.mb).mat(S.WHITE,3,0,.1).hex(e.pick(["#ff4fd8","#a04fff","#ff6a8a"]));for(let r=6;r<n.y1-1;r+=3.3)t.mb.box(0,r,.02,i.W,r+.12,.12);t.mb.reset()}s.dt==="entertainment"&&e.chance(.4)&&kd(t,i,.4,Math.min(i.W-.4,4),2.6,e,.15)},hotel(s,t,e){Jd.pencil(s,t,e)},commercial(s,t,e){let n=s.shells[0],i=jt.forRect(s.fp,s.front);if(zs(t,n),Fs(t,n,e),Ua(t,s,i,e,n.f[s.front].gh||4.2),s.lot.corner&&Ua(t,s,jt.forRect(s.fireStair?n:s.fp,Hd(s)),e,4.2),s.fireStair&&Gd(t,s),s.dt==="upscale"){i.use(t.mb).mat(S.WHITE,1.4,0,.1).hex(e.pick(["#fff4e0","#e0f0ff","#ffe0c0"]));for(let r=1;r<i.W-.5;r+=e.range(2.5,4))t.mb.box(r-.08,5,0,r+.08,n.y1-.5,.25);t.mb.reset()}Bd(t,s,n,e,e.int(0,3))},dept(s,t,e){let n=s.shells[0],i=jt.forRect(s.fp,s.front);zs(t,n,1.2),Fs(t,n,e,.5);let r=Math.floor(i.W/7);for(let a=0;a<r;a++){let o=kt.billboard[Math.floor(e.next()*kt.billboard.length)],l=(a+.5)/r*i.W;i.use(t.sb).mat(0,1.4,0,.2).white();let c=Math.min(14,n.y1-9);c>4&&t.sb.sign(l,7,.15,c/1.9,c,0,{u0:o.u0,v0:o.v0,u1:o.u0+(o.u1-o.u0)*.5,v1:o.v1},!1)}t.sb.reset(),Ua(t,s,i,e,5.5),i.use(t.mb).mat(S.METAL).hex("#30343a").box(i.W*.3,4.2,0,i.W*.7,4.5,3),t.mb.mat(S.WHITE,2.5,0,0).hex("#fff4e0").box(i.W*.32,4.18,.2,i.W*.68,4.2,2.8,{top:!1,bottom:!0}),t.mb.reset(),i.light(t,i.W/2,4,1.8,br,3,12,0,{pool:5,halo:0,poolI:.6})},office(s,t,e){let n=s.shells[s.shells.length-1],i=jt.forRect(s.fp,s.front);if(zs(t,n,1.2,"#b8bcc0"),Fs(t,n,e,.6),s.company&&n.x1-n.x0>12){let l=kt.company[Math.floor(e.next()*kt.company.length)],c=jt.forRect(n,s.front),h=Math.min(c.W-2,14);c.use(t.sb).mat(0,2,0,.2).white().sign(c.W/2,n.y1+1.4,0,h,h/l.aspect,0,l,!1),t.sb.reset(),c.use(t.mb).mat(S.METAL).hex("#3a3c40").box(c.W/2-h/2,n.y1,-.3,c.W/2+h/2,n.y1+1.4,-.1),t.mb.reset()}i.use(t.mb).mat(S.METAL).hex("#4a5058").box(i.W*.35,4.3,0,i.W*.65,4.55,2.5),t.mb.mat(S.WHITE,2.2,0,0).hex("#fff8ec").box(i.W*.37,4.28,.2,i.W*.63,4.3,2.3,{top:!1,bottom:!0}),t.mb.reset(),i.light(t,i.W/2,4.2,1.5,br,2.6,10,0,{pool:4,halo:0});let r=s.lot,o=jt.forRect(r,s.front).D-i.D;for(let l of[1.5,i.W-1.5])cn(t,i.wx(l,1.6),i.wz(l,1.6),"zelkova",.8)},tower(s,t,e){let n=s.shells[0];zs(t,n,1.1,"#b8bcc0");let i=s.shells[s.shells.length-1];zs(t,i,1.5,"#9aa0a8");let r=s.crown,a=(r.x0+r.x1)/2,o=(r.z0+r.z1)/2,l=t.mb;s.helipad?(l.reset().mat(S.CONCRETE).hex("#5a5e62").cyl(a,i.y1,o,Math.min(r.x1-r.x0,r.z1-r.z0)*.38,Math.min(r.x1-r.x0,r.z1-r.z0)*.38,.15,16,1),l.mat(S.WHITE).hex("#e8e8e8").box(a-2.5,i.y1+.16,o-.4,a+2.5,i.y1+.17,o+.4),l.box(a-2.5,i.y1+.16,o-3,a-1.7,i.y1+.17,o+3),l.box(a+1.7,i.y1+.16,o-3,a+2.5,i.y1+.17,o+3)):(l.reset().mat(S.F_BLANK_DARK).hex("#9aa0a8").box(a-6,i.y1,o-5,a+6,i.y1+6,o+5,{tile:4,topLayer:S.ROOF_CONCRETE}),l.mat(S.METAL).hex("#b0b4b8").cyl(a,i.y1+6,o,.3,.08,18,6,1)),l.reset();let c=jt.forRect(n,s.front);for(let h=2;h<c.W-2;h+=e.range(6,10))cn(t,c.wx(h,2),c.wz(h,2),e.chance(.3)?"cherry":"zelkova",.9);$n(l,c.wx(c.W/2-4,1.5),c.wz(c.W/2-4,1.5),c.yaw),$n(l,c.wx(c.W/2+4,1.5),c.wz(c.W/2+4,1.5),c.yaw),c.use(l).mat(S.METAL).hex("#4a5058").box(c.W*.4,5,0,c.W*.6,5.3,3),l.mat(S.WHITE,2.4,0,0).hex("#fff8ec").box(c.W*.42,4.98,.2,c.W*.58,5,2.8,{top:!1,bottom:!0}),l.reset(),c.light(t,c.W/2,4.8,1.5,br,3,12,0,{pool:5,halo:0}),Fs(t,n,e,.3)},apartment(s,t,e){w2(s,t,e)},apaato(s,t,e){T2(s,t,e)},house(s,t,e){E2(s,t,e)},machiya(s,t,e){let n=s.shells[0],i=jt.forRect(s.fp,s.front),r=t.mb;i.use(r).mat(S.ROOF_TILE_GREY).hex("#ffffff"),r.quad(-.1,3.5,0,i.W+.1,3.5,0,i.W+.1,3.1,1,-.1,3.1,1,0,0,i.W/2.5,.4),r.mat(S.WOOD).hex("#3a2818").box(-.1,3,.9,i.W+.1,3.12,1.05),r.reset();let a=kt.kanban[Math.floor(e.next()*kt.kanban.length)],o=Math.min(i.W-.6,3.2);i.use(t.sb).mat(0,.9,0,.3).white().sign(i.W/2,3.65,.08,o,o/a.aspect,0,a,!1),t.sb.reset();let l=e.int(1,2);for(let c=0;c<l;c++){let h=l===1?e.chance(.5)?.6:i.W-.6:c?i.W-.6:.6;Un(t,i.wx(h,.6),2.05,i.wz(h,.6),e.range(0,.3),e.range(.9,1.3))}e.chance(.4)&&pc(r,i.wx(i.W*.3,.5),i.wz(i.W*.3,.5),1.1,e),e.chance(.3)&&$n(r,i.wx(i.W/2,.6),i.wz(i.W/2,.6),i.yaw),e.chance(.35)&&Rf(t,i.wx(i.W-.3,1.1),i.wz(i.W-.3,1.1),i.yaw),i.light(t,i.W/2,2.2,.8,br,1.6,7,.1,{pool:2.6,halo:0,poolI:.5})},izakaya(s,t,e){let n=s.shells[0],i=jt.forRect(s.fp,s.front);n.y1>7&&zs(t,n,.8),Fs(t,n,e,.5),kd(t,i,.3,i.W-.3,2.55,e,e.range(0,.3));let r=kt.hsign[Math.floor(e.next()*kt.hsign.length)],a=Math.min(i.W-.4,4);if(i.use(t.sb).mat(0,2,0,.15).white().sign(i.W/2,3.45,.06,a,a/r.aspect,0,r,!1),t.sb.reset(),e.chance(.5)){let o=kt.vsign[Math.floor(e.next()*kt.vsign.length)];i.use(t.sb).mat(0,2.4,0,.1).white().sign(i.W-.5,.1,.9,.35,1.4,0,o,!0,!1),t.sb.reset()}if(e.chance(.4)){i.use(t.mb).mat(S.PAINT).hex(e.pick(["#d8262e","#f2c21a","#1d5fbf"]));for(let o=0;o<e.int(1,4);o++)t.mb.box(.3,o*.32,.3,.75,o*.32+.3,.65);t.mb.reset()}i.light(t,i.W/2,2.4,.8,Yt("#ffb070"),1.8,7,.1,{pool:2.8,halo:0,poolI:.55})},konbini(s,t,e){A2(s,t,e)},warehouse(s,t,e){let n=s.shells[0],i=jt.forRect(s.fp,s.front),r=t.mb;for(let a=4;a<i.W-2;a+=12)i.use(r).mat(S.WHITE,3,0,.1).hex("#ffcf80").box(a-.3,6.2,0,a+.3,6.5,.5),r.reset(),i.light(t,a,6,1,Yt("#ffb060"),2.4,14,.1,{pool:5,halo:.5});if(s.containers){let a=s.lot,o=jt.forRect(a,s.front),l=["#b83a2a","#2a5a9a","#3a8a4a","#d8a020","#7a3a7a","#5a6a7a","#c86a2a"];if(o.D-i.D>6)for(let h=0;h<Math.floor((o.W-4)/3);h++){if(e.chance(.3))continue;let f=e.int(1,3);for(let u=0;u<f;u++){o.use(r).mat(S.CORRUGATED).hex(e.pick(l));let d=2+h*3,p=-2;r.box(d,u*2.6,p-6.1,d+2.45,u*2.6+2.6,p,{tile:3}),o.box(t,d,u*2.6,p-6.1,d+2.45,u*2.6+2.6,p,2)}}r.reset()}},parking(s,t,e){R2(s,t,e)},garden(s,t,e){let n=s.fp;t.mb.reset().mat(S.GRASS,0,1).hex("#ffffff").flat(n.x0,n.z0,n.x1,n.z1,.05,4);let r=Math.max(1,Math.floor((n.x1-n.x0)*(n.z1-n.z0)/40));for(let a=0;a<r;a++){let o=e.range(n.x0+1,n.x1-1),l=e.range(n.z0+1,n.z1-1);e.chance(.5)?cn(t,o,l,e.pick(["zelkova","cherry","maple","pine"]),e.range(.6,.9)):cn(t,o,l,"bush",e.range(.8,1.4))}S2(t,n,"#6a6e72")},shrine(s,t,e){I2(s,t,e)}};function Hd(s){let t=s.lot.touch;for(let e of["e","w","n","s"])if(t[e]&&e!==s.front&&e!==Vd[s.front])return e;return s.front}function S2(s,t,e){let n=s.mb;n.reset().mat(S.METAL).hex(e);let i=1.1;n.box(t.x0,i-.06,t.z0,t.x1,i,t.z0+.05).box(t.x0,i-.06,t.z1-.05,t.x1,i,t.z1),n.box(t.x0,i-.06,t.z0,t.x0+.05,i,t.z1).box(t.x1-.05,i-.06,t.z0,t.x1,i,t.z1);for(let r=t.x0;r<=t.x1;r+=2)n.box(r-.03,0,t.z0,r+.03,i,t.z0+.05),n.box(r-.03,0,t.z1-.05,r+.03,i,t.z1);for(let r=t.z0;r<=t.z1;r+=2)n.box(t.x0,0,r-.03,t.x0+.05,i,r+.03),n.box(t.x1-.05,0,r-.03,t.x1,i,r+.03);n.mat(S.GRATING).hex("#8a8e92"),n.box(t.x0,.1,t.z0,t.x1,i-.06,t.z0+.02,{top:!1}),n.reset()}function w2(s,t,e){let n=jt.forRect(s.fp,s.front),i=n.W,r=n.D,a=t.mb,o=s.fh,l=s.floors,c=l*o,{corr:h,bal:f}=s.local,u=s.stairW,d=s.corrFront,p=s.tint,g=d?-h:-r,x=d?0:-r+h,m=d?0:-r,_=d?-.18:-r,v=d?0:-r+.18;for(let F=1;F<=l;F++){let I=F*o,H=F===l;n.use(a).mat(S.CONCRETE).hex(p);let G=H&&u?i-u:i;if(a.box(0,I-.22,g,i,I,x,{tile:3}),n.box(t,0,I-.22,g,i,I,x),a.mat(S.CONCRETE).hex(p).box(0,I,_,i,I+1.1,v,{tile:3}),n.box(t,0,I,_,i,I+1.1,v),a.box(0,I,g,.18,I+1.1,x),n.box(t,0,I,g,.18,I+1.1,x),u||(a.box(i-.18,I,g,i,I+1.1,x),n.box(t,i-.18,I,g,i,I+1.1,x)),!H)for(let B=3;B<G-1;B+=6)n.use(a).mat(S.WHITE,2.2,0,.05+e.next()*.1).hex("#fff6e0").box(B-.2,I+o-.3,(g+x)/2-.1,B+.2,I+o-.22,(g+x)/2+.1),n.light(t,B,I+o-.4,(g+x)/2,Yt("#fff0d0"),.9,5,.08,{pool:1.6,groundY:I+.02,halo:.3,haloI:.4})}for(let F=3;F<i-1;F+=6)n.use(a).mat(S.WHITE,2.2,0,.1).hex("#fff6e0").box(F-.2,o-.5,(g+x)/2-.1,F+.2,o-.42,(g+x)/2+.1),n.light(t,F,o-.6,(g+x)/2,Yt("#fff0d0"),1,5,.1,{pool:1.8,halo:.3,haloI:.4});if(u&&d){let F=i-u,I=i-u/2,H=i,G=-h,B=-h-2.4,V=B-1.2;for(let X=0;X<l;X++){let $=X*o,et=$+o/2,Mt=$+o;n.use(a).mat(S.CONCRETE).hex("#bdb9b0"),Mc(a,F,I,G,B,$,et),n.ramp(t,F,B,I,G,$,et,"-z",1),a.box(F,et-.2,V,H,et,B,{tile:3}),n.box(t,F,et-.2,V,H,et,B),Mc(a,I,H,B,G,et,Mt),n.ramp(t,I,B,H,G,et,Mt,"+z",1),a.mat(S.CONCRETE).hex(p).box(I-.06,$,B,I+.06,Mt,G),n.box(t,I-.06,Math.max($,et-1.6),B,I+.06,Mt,G),n.use(a).mat(S.WHITE,2,0,.05).hex("#fff8e8").box(H-.25,et+2,V+.3,H-.1,et+2.15,V+.6),n.light(t,H-.6,et+1.9,V+.6,Yt("#fff4e0"),.8,4,.06,{pool:1.3,groundY:et+.02,halo:.25})}n.use(a).mat(S.CONCRETE).hex(p),a.box(H-.15,0,V,H,c+1.1,G,{tile:3}),n.box(t,H-.15,0,V,H,c+1.1,G),n.use(a).mat(S.METAL).hex("#8a9096"),Ff(a,t,n,F,V,F,G,c,1.1),Ff(a,t,n,F,V,H,V,c,1.1),Ff(a,t,n,F,G,I,G,c,1.1)}let y=s.shells[0],b={x0:s.fp.x0,z0:s.fp.z0,x1:s.fp.x1,z1:s.fp.z1,y1:c};n.use(a).mat(S.ROOF_CONCRETE).hex("#ffffff"),d&&(a.box(0,c-.22,-h,u?i-u:i,c,0,{tile:6}),n.box(t,0,c-.22,-h,u?i-u:i,c,0),u&&(a.box(i-u,c-.22,-h,i,c,0,{tile:6}),n.box(t,i-u,c-.22,-h,i,c,0))),n.use(a).mat(S.CONCRETE).hex(p),a.box(0,c,-.2,i,c+1.1,0).box(0,c,-r,i,c+1.1,-r+.2),a.box(0,c,-r,.2,c+1.1,0).box(i-.2,c,-r,i,c+1.1,0),n.box(t,0,c,-.2,i,c+1.1,0),n.box(t,0,c,-r,i,c+1.1,-r+.2),n.box(t,0,c,-r,.2,c+1.1,0),n.box(t,i-.2,c,-r,i,c+1.1,0),Fs(t,{x0:s.fp.x0+1,z0:s.fp.z0+1,x1:s.fp.x1-1,z1:s.fp.z1-1,y1:c},e,.5);let w=d?-r:-f,M=d?-r+f:0,T=Math.max(1,Math.round((u&&d?i-u:i)/5.5)),P=(u&&d?i-u:i)/T,R=d?-r:0;for(let F=1;F<l;F++){let I=F*o;n.use(a).mat(S.CONCRETE).hex(p),a.box(0,I-.2,w,i,I,M,{tile:3}),n.box(t,0,I-.2,w,i,I,M);let H=e.chance(.6),G=d?-r:-.12,B=d?-r+.12:0;H?a.mat(S.CONCRETE).hex(p).box(0,I,G,i,I+1.05,B,{tile:3}):(a.mat(S.WHITE_GLOSS,0,fe).hex("#8aa0b0").box(0,I+.1,G,i,I+1,B),a.mat(S.METAL).hex("#d8dcdf").box(0,I+1,G-.02,i,I+1.08,B+.02)),n.box(t,0,I,G,i,I+1.05,B);for(let V=0;V<=T;V++){let X=V*P;a.mat(S.CONCRETE).hex("#d8d4cc").box(X-.05,I,w,X+.05,I+o-.2,M)}for(let V=0;V<T;V++){let X=V*P;e.chance(.7)&&fc(a,n.wx(X+.6,d?-r+.85:-.4),I,n.wz(X+.6,d?-r+.85:-.4),n.yaw+(d?wn:0)),e.chance(.45)&&$d(a,n,X+1.4,X+P-.6,I+1.9,d?-r+.6:-.55,e),e.chance(.3)&&pc(a,n.wx(X+P-.6,d?-r+.5:-.45),n.wz(X+P-.6,d?-r+.5:-.45),.8,e)}}a.reset();let C=e.int(2,6),D=.9;for(let F=0;F<C;F++)Yi(a,n.wx(1+F*.7,D),n.wz(1+F*.7,D),n.yaw+wn/2+e.range(-.1,.1),e.pick(["#c0c4c8","#2a2a2a","#c83030","#3050a0","#e8e8e0"]));{let F=new $t(s.seed^1472),I=F.int(0,2);for(let H=0;H<I;H++)Fa(t,n.wx(1.3+(C+H)*.85,D),n.wz(1.3+(C+H)*.85,D),n.yaw+wn/2+F.range(-.15,.15),F)}e.chance(.4)&&ds(t,n.wx(i-.8,.85),n.wz(i-.8,.85),n.yaw,1)}function Gd(s,t){let e=t.fireStair,n=jt.forRect(t.fp,t.front),i=s.mb,r=new $t(t.seed^61926),a=n.D,o=1.1,l=-a+e.sd,c=-a,h=e.side==="r"?[e.xa,e.xa+e.sw/2]:[e.xa+e.sw/2,e.xb],f=e.side==="r"?[e.xa+e.sw/2,e.xb]:[e.xa,e.xa+e.sw/2],u=e.side==="r"?e.xb-.04:e.xa+.04,d=e.xa+e.sw/2,p=m=>m===0?0:e.gh+(m-1)*e.fh,g=e.floors-1;for(let m=0;m<g;m++){let _=p(m),v=p(m+1),y=(_+v)/2;n.use(i).mat(S.METAL).hex(e.col),Mc(i,h[0],h[1],l-o,c+o,_,y),n.ramp(s,h[0],c+o,h[1],l-o,_,y,"-z",1),i.mat(S.GRATING).hex(e.col).box(e.xa,y-.12,c,e.xb,y,c+o,{tile:1,bottom:!0}),n.box(s,e.xa,y-.12,c,e.xb,y,c+o),n.use(i).mat(S.METAL).hex(e.col),Mc(i,f[0],f[1],c+o,l-o,y,v),n.ramp(s,f[0],c+o,f[1],l-o,y,v,"+z",1),i.mat(S.GRATING).hex(e.col).box(e.xa,v-.12,l-o,e.xb,v,l,{tile:1,bottom:!0}),n.box(s,e.xa,v-.12,l-o,e.xb,v,l),n.use(i).mat(S.METAL).hex(e.col),i.beam(d,_-.12,l-o,d,y-.12,c+o,.06,.28),i.beam(d,y-.12,c+o,d,v-.12,l-o,.06,.28),i.pipe(d,_+.95,l-o,d,y+.95,c+o,.022,4),i.pipe(d,y+.95,c+o,d,v+.95,l-o,.022,4),i.pipe(d,_,l-o,d,_+.95,l-o,.02,4).pipe(d,y,c+o,d,y+.95,c+o,.02,4),n.box(s,d-.05,Math.max(_+.3,y-1.6),c+o,d+.05,v+1,l-o);let b=1;i.pipe(u,y+b,c+o,u,v+b,l-o,.025,5),i.pipe(u,y+b*.5,c+o,u,v+b*.5,l-o,.018,4),i.pipe(e.xa,y+b,c+.03,e.xb,y+b,c+.03,.025,5),i.pipe(u,y+b,c,u,y+b,c+o,.025,5),i.pipe(u,v+b,l-o,u,v+b,l,.025,5);for(let[M,T]of[[c+.03,y],[c+o,y],[l-o,v],[l-.05,v]])i.pipe(u,T,M,u,T+b,M,.022,4);let w=e.side==="r"?e.xa+.2:e.xb-1.1;i.mat(S.DOOR_STEEL).hex("#c8ccd0").box(w,v,l-.04,w+.9,v+2.05,l,{sides:1,top:!1}),i.mat(S.WHITE,2.2,0,.05+r.next()*.15).hex("#fff4e0").box(w+.35,v+2.25,l-.12,w+.55,v+2.4,l),i.reset(),n.light(s,w+.45,v+2.2,l-.4,Yt("#fff0d8"),.7,4,.05,{pool:1.2,groundY:v+.02,halo:.25}),n.use(i).mat(S.WHITE,2,Oe).hex("#30c060").box(w+.95,v+1.9,l-.06,w+1.25,v+2.05,l),i.reset()}n.use(i).mat(S.METAL).hex(e.col);for(let m of[c+.06,l-o])i.box(u-.06,0,m-.06,u+.06,p(g)+1,m+.06);i.reset();let x=e.side==="r"?e.xb-.05:e.xa;n.box(s,x,p(1)*.5,c,x+.05,p(g)+1.1,l),n.box(s,e.xa,p(1)*.5,c-.02,e.xb,p(g)+1.1,c+.05)}function Mc(s,t,e,n,i,r,a){let o=Math.max(3,Math.round(Math.abs(a-r)/.18));for(let l=0;l<o;l++){let c=l/o,h=(l+1)/o,f=n+(i-n)*c,u=n+(i-n)*h,d=r+(a-r)*h;s.box(t,d-.2,Math.min(f,u),e,d,Math.max(f,u),{tile:2})}}function Ff(s,t,e,n,i,r,a,o,l){let c=Math.hypot(r-n,a-i),h=Math.max(1,Math.round(c/1.2));for(let f=0;f<=h;f++){let u=f/h,d=n+(r-n)*u,p=i+(a-i)*u;s.box(d-.03,o,p-.03,d+.03,o+l,p+.03)}s.beam(n,o+l,i,r,o+l,a,.06,.06),s.beam(n,o+l*.5,i,r,o+l*.5,a,.04,.04),e.box(t,Math.min(n,r)-.05,o,Math.min(i,a)-.05,Math.max(n,r)+.05,o+l,Math.max(i,a)+.05)}function $d(s,t,e,n,i,r,a){t.use(s).mat(S.METAL).hex("#c8ccce").beam(e,i,r,n,i,r,.03,.03);let o=["#ffffff","#e8e0d0","#7a9ac8","#d86a6a","#f0d070","#5a5a5a","#9ac89a","#f4b8c8"];for(let l=e+.2;l<n-.2;l+=a.range(.35,.7)){let c=a.range(.25,.5),h=a.range(.4,.8);s.mat(S.WHITE,0,Sn).hex(a.pick(o)).box(l,i-h,r-.01,l+c,i-.02,r+.01)}}function T2(s,t,e){let n=jt.forRect(s.fp,s.front),i=n.W,r=t.mb,a=s.fh,o=1.3,l=e.pick(["#7a5a40","#5a6a7a","#8a8f94","#6a4a3a","#4a5a4a"]);n.use(r).mat(S.METAL).hex(l),r.box(0,a-.18,-o,i,a,0,{tile:2}),n.box(t,0,a-.18,-o,i,a,0,1);for(let g=.1;g<=i;g+=Math.max(2.5,i/4))r.box(g-.06,0,-.12,g+.06,a,0);let c=i-1.1;r.mat(S.METAL).hex(l);for(let g=0;g<c;g+=.15)r.box(g,a,-.06,g+.03,a+1,-.02);r.box(0,a+.95,-.1,c,a+1.05,0),n.box(t,0,a,-.12,c,a+1.05,0,1),r.box(0,a,-o,.08,a+1.05,0),n.box(t,0,a,-o,.08,a+1.05,0,1);let h=i-1.1-4.6,f=i-1.1,u=.05,d=1.05,p=15;for(let g=0;g<p;g++){let x=h+(f-h)*g/p,m=h+(f-h)*(g+1)/p,_=a*(g+1)/p;r.box(x,_-.06,u,m,_,d,{tile:2})}n.ramp(t,h,u,f,d,0,a,"+x",1),r.beam(h,.05,d,f,a,d,.06,.25),r.beam(h,.95,d,f,a+.95,d,.05,.05),n.box(t,h,0,d-.05,f,a+1,d+.08,1),r.box(i-1.1,a-.18,0,i,a,d,{tile:2}),n.box(t,i-1.1,a-.18,0,i,a,d,1),r.box(i-.06,a,-o,i,a+1.05,d),n.box(t,i-.06,a,-o,i,a+1.05,d,1),r.box(i-1.1,a,d-.05,i,a+1.05,d),n.box(t,i-1.1,a,d-.05,i,a+1.05,d,1),r.mat(S.ROOF_METAL).hex("#ffffff").box(-.3,a*2,-o-.2,i+.3,a*2+.12,.4,{tile:3});for(let g=1.5;g<i-1;g+=3.5)n.use(r).mat(S.WHITE,2,0,.05+e.next()*.15).hex("#fff2d0").box(g-.12,a*2-.25,-.8,g+.12,a*2-.1,-.6),n.light(t,g,a*2-.4,-.7,Yt("#ffe8c0"),.8,5,.1,{pool:1.5,groundY:a+.02,halo:.3}),n.use(r).mat(S.WHITE,2,0,.05+e.next()*.15).hex("#fff2d0").box(g-.12,a-.45,-.8,g+.12,a-.3,-.6),n.light(t,g,a-.5,-.7,Yt("#ffe8c0"),.8,5,.1,{pool:1.5,halo:.3});r.reset(),n.use(r).mat(S.METAL).hex("#b8b8b0").box(.3,.8,-.3,1.5,1.4,-.05),r.reset();for(let g=0;g<e.int(1,3);g++)Yi(r,n.wx(2+g*.7,.6),n.wz(2+g*.7,.6),n.yaw+wn/2,e.pick(["#c0c4c8","#2a2a2a","#c83030","#e8e8e0"]));for(let g=0;g<3;g++)fc(r,n.wx(1+g*3,-n.D-.05),g%2?a:0,n.wz(1+g*3,-n.D-.05),n.yaw+wn)}function E2(s,t,e){let n=s.shells[0],i=jt.forRect(s.fp,s.front),r=t.mb,a=s.lot,o=jt.forRect(a,s.front),l=s.wallRect,c=e.range(.9,1.5),h={a:e.range(.25,.55),w:1.6};r.reset().mat(S.BLOCKWALL).hex("#ffffff");let f=[],u=jt.forRect(l,s.front),d=u.W*h.a,p=d+h.w,g=e.chance(.4);f.push([0,0,d,0],[p+(g?2.6:0),0,u.W,0],[0,0,0,-u.D],[u.W,0,u.W,-u.D],[0,-u.D,u.W,-u.D]);for(let[_,v,y,b]of f){if(Math.abs(y-_)+Math.abs(b-v)<.2)continue;let w=Math.min(_,y)-(_===y?.08:0),M=Math.max(_,y)+(_===y?.08:0),T=Math.min(v,b)-(v===b?.08:0),P=Math.max(v,b)+(v===b?.08:0);u.use(r).box(w,0,T,M,c,P,{tile:1.6}),u.box(t,w,0,T,M,c,P)}if(u.use(r).mat(S.CONCRETE).hex("#9a968e").box(d-.3,0,-.15,d,c+.2,.15),r.box(p,0,-.15,p+.3,c+.2,.15),r.mat(S.WHITE,1.6,0,.02+e.next()*.1).hex("#fff0d0").box(d-.25,c+.2,-.1,d-.05,c+.4,.1),r.reset(),u.light(t,d-.15,c+.3,.3,Yt("#ffe0b0"),.7,4,.05,{pool:1.4,halo:.25}),i.use(r).mat(S.PAINT).hex("#5a5048").box(i.W*.3,2.3,0,i.W*.3+1.6,2.4,.8),r.mat(S.WOOD).hex(e.pick(["#6a4a32","#3a3a3a","#8a6a4a","#5a3a2a"])).box(i.W*.3+.3,0,-.02,i.W*.3+1.3,2.1,.02),r.mat(S.WHITE,1.8,0,.05+e.next()*.2).hex("#fff0d0").box(i.W*.3+1.4,1.8,0,i.W*.3+1.55,2,.12),r.reset(),i.light(t,i.W*.3+1,2,.6,Yt("#ffd8a0"),.8,4.5,.1,{pool:1.6,halo:.3}),e.chance(.6)){let _=e.range(0,i.W*.3),v=Math.min(i.W,_+e.range(2.5,4.5));i.use(r).mat(S.METAL).hex("#b8bcc0").box(_,2.8,0,v,2.9,.9);for(let y=_;y<=v;y+=.12)r.box(y,2.9,.85,y+.02,3.8,.88);r.box(_,3.75,.82,v,3.82,.9),r.reset(),e.chance(.6)&&$d(r,i,_+.2,v-.2,4.5,.55,e),r.reset()}let x=o.D-i.D;e.chance(.6)&&cn(t,u.wx(.9,-u.D+1),u.wz(.9,-u.D+1),e.pick(["pine","maple","zelkova","cherry"]),.6);for(let _=0;_<e.int(1,4);_++)pc(r,u.wx(p+.4+_*.5,-.4),u.wz(p+.4+_*.5,-.4),e.range(.6,1),e);fc(r,i.wx(i.W+.02,-1.5),0,i.wz(i.W+.02,-1.5),i.yaw+wn/2),e.chance(.35)&&Yi(r,u.wx(d+.8,-.8),u.wz(d+.8,-.8),i.yaw+wn/2,e.pick(["#c0c4c8","#2a2a2a","#c83030","#3a6ab0"]));let m=u.D-i.D;if(g&&m>3.7&&p+2.6<u.W){let _=new $t(s.seed^3239),v=m>4.9&&_.chance(.4)?"sedan":"kei";qi(t,u.wx(p+1.3,-m/2),u.wz(p+1.3,-m/2),i.yaw+wn,v,_)}}function A2(s,t,e){let n=jt.forRect(s.fp,s.front),i=t.mb,r=s.konbini,a=li["konbini_"+r.name];n.use(t.sb).mat(0,1.6,Oe,0).white(),t.sb.sign(n.W/2,3.6,.06,n.W,.9,0,a,!1),t.sb.reset(),n.use(i).mat(S.PAINT).hex("#f4f4f4").box(-.1,4.5,-.3,n.W+.1,4.8,.3),i.box(0,3.3,0,n.W,3.5,1.4),i.mat(S.WHITE,2.6,Oe).hex("#ffffff").box(.3,3.28,.3,n.W-.3,3.3,1.2,{top:!1,bottom:!0}),i.reset(),n.light(t,n.W/2,3,1,Yt("#f4f8ff"),4,14,0,{always:!0,pool:Math.min(9,n.W*.6),halo:0,poolI:.9,sx:1.4,sz:.9,pz:0}),dc(i,n.wx(n.W-1.6,.6),n.wz(n.W-1.6,.6),n.yaw);for(let h=0;h<e.int(2,6);h++)Yi(i,n.wx(.8+h*.7,2.2),n.wz(.8+h*.7,2.2),n.yaw+wn/2,e.pick(["#c0c4c8","#2a2a2a","#c83030","#3050a0","#e8e8e0"]));let o=jt.forRect(s.lot,s.front),l=o.D-n.D-.3;if(l>5){o.use(i).mat(S.WHITE).hex("#e8e8e8");for(let f=1;f<o.W-1;f+=2.6)i.box(f,.02,-l+.5,f+.12,.03,-.5);i.reset();let h=new $t(s.seed^3083);for(let f=1;f+2.6<o.W-1;f+=2.6)!h.chance(.35)||l<5.2||qi(t,o.wx(f+1.36,-l/2),o.wz(f+1.36,-l/2),o.yaw+wn+h.range(-.03,.03),h.chance(.5)?"kei":If(h,s.dt),h);h.chance(.5)&&Fa(t,n.wx(n.W-.6,1.4),n.wz(n.W-.6,1.4),n.yaw+wn/2+h.range(-.2,.2),h)}let c=e.chance(.5)?.4:o.W-.4;o.use(i).mat(S.METAL).hex("#d8d8d8").cyl(c,0,-.4,.12,.12,6.5,6,1),i.mat(S.PAINT).hex(r.stripes[0]).box(c-.9,6,-.55,c+.9,7.6,-.25),i.reset(),o.use(t.sb).mat(0,1.8,Oe,0).white(),t.sb.sign(c,6.1,-.24,1.7,1.4,0,{u0:a.u0,v0:a.v0+(a.v1-a.v0)*.45,u1:a.u0+(a.u1-a.u0)*.34,v1:a.v1},!1),t.sb.sign(c,6.1,-.56,1.7,1.4,wn,{u0:a.u0,v0:a.v0+(a.v1-a.v0)*.45,u1:a.u0+(a.u1-a.u0)*.34,v1:a.v1},!1),t.sb.reset(),t.box(s.fp.x0,0,s.fp.z0,s.fp.x1,4.8,s.fp.z1)}function R2(s,t,e){let n=s.fp,i=t.mb,r=jt.forRect(n,s.front);if(r.W>7&&r.D>8&&s.dt!=="residential"&&new $t(s.seed^1310).chance(.3))return Ad(t,n,r,e);i.reset().mat(S.ASPHALT_LIGHT,0,1).hex("#ffffff").flat(n.x0,n.z0,n.x1,n.z1,.04,8),i.mat(S.WHITE).hex("#e8e8e8");let a=Math.max(1,Math.floor((r.W-1)/2.6));for(let l=0;l<=a;l++){let c=.5+l*2.6;r.use(i).box(c-.06,.045,-r.D+.5,c+.06,.05,-r.D+5.5)}for(let l=0;l<a;l++){if(e.chance(.4))continue;let c=.5+l*2.6+1.3;C2(t,r,c,-r.D+3,e),r.use(i).mat(S.METAL).hex("#606468").box(c-.4,.04,-r.D+2.6,c+.4,.12,-r.D+3.2)}i.reset();let o=kt.coinparking[0];r.use(i).mat(S.METAL).hex("#cfd2d4").cyl(.4,0,-.3,.06,.06,3.2,6,1),i.reset(),r.use(t.sb).mat(0,2.2,Oe,0).white().sign(.4,2.6,-.24,1.6,.8,0,o,!0,!1),t.sb.reset(),r.use(i).mat(S.PAINT).hex("#e8c020").box(r.W-1.2,0,-.6,r.W-.6,1.5,-.2),i.mat(S.WHITE,1.6,Oe).hex("#e0f0ff").box(r.W-1.15,1,-.21,r.W-.65,1.35,-.19),i.reset(),r.light(t,r.W/2,4,-r.D/2,Yt("#e8f0ff"),1.4,12,.1,{pool:Math.min(r.W,r.D)*.45,halo:0})}function C2(s,t,e,n,i,r){let a=t.yaw+(i.chance(.6)?wn:0)+i.range(-.04,.04);qi(s,t.wx(e+i.range(-.1,.1),n),t.wz(e,n),a,r||If(i,s.curB?s.curB.dt:""),i)}function I2(s,t,e){let n=s.fp,i=t.mb,r=jt.forRect(n,s.front);i.reset().mat(S.GRAVEL,0,1).hex("#ffffff").flat(n.x0,n.z0,n.x1,n.z1,.04,3),r.use(i).mat(S.STONE_PATH).hex("#ffffff").box(r.W/2-.7,0,-r.D+2,r.W/2+.7,.08,0),Ba(t,r.wx(r.W/2,-1),r.wz(r.W/2,-1),r.yaw,Math.min(3.2,r.W*.5),3.4);let a=Math.min(3.6,r.W-1.5),o=Math.min(3.2,r.D-4);if(o>1.5){r.use(i).mat(S.WOOD).hex("#8a5a3a").box(r.W/2-a/2,.6,-r.D+.8,r.W/2+a/2,2.4,-r.D+.8+o),i.mat(S.STONE_PATH).hex("#c8c0b0").box(r.W/2-a/2-.2,0,-r.D+.6,r.W/2+a/2+.2,.6,-r.D+1+o),i.mat(S.ROOF_TILE_GREEN).hex("#ffffff").gableRoof(r.W/2-a/2,-r.D+.8,r.W/2+a/2,-r.D+.8+o,2.4,1.3,!0,.5,2),i.reset(),r.box(t,r.W/2-a/2-.2,0,-r.D+.6,r.W/2+a/2+.2,3.5,-r.D+1+o);for(let l of[-1,1])Os(t,r.wx(r.W/2+l*(a/2+.6),-r.D+o+1.6),r.wz(r.W/2+l*(a/2+.6),-r.D+o+1.6),.7)}cn(t,r.wx(.8,-r.D+1),r.wz(.8,-r.D+1),"pine",.8),r.W>6&&cn(t,r.wx(r.W-.8,-r.D+1.2),r.wz(r.W-.8,-r.D+1.2),"cherry",.8)}function Ba(s,t,e,n,i=4,r=4.2,a="#d8401e"){let o=s.mb;o.at(t,0,e,n).mat(S.PAINT).hex(a);let l=i*.06+.12;o.cyl(-i/2,0,0,l,l*.9,r,8,0),o.cyl(i/2,0,0,l,l*.9,r,8,0),o.box(-i/2-.3,r*.78,-l*.6,i/2+.3,r*.78+.25,l*.6),o.hex("#1a1a1a").box(-i/2-.7,r,-l,i/2+.7,r+.32,l),o.quad(-i/2-.9,r+.32,-l,i/2+.9,r+.32,-l,i/2+.9,r+.32,l,-i/2-.9,r+.32,l),o.hex("#111").cyl(-i/2,0,0,l*1.1,l*1.1,.4,8,1),o.cyl(i/2,0,0,l*1.1,l*1.1,.4,8,1),o.reset();let c=Math.cos(n),h=Math.sin(n);for(let f of[-i/2,i/2]){let u=t+f*c,d=e-f*h;s.box(u-l,0,d-l,u+l,r,d+l)}}function Os(s,t,e,n=1,i=.2){let r=s.mb;r.at(t,0,e,0).mat(S.CONCRETE).hex("#9a968c"),r.box(-.35*n,0,-.35*n,.35*n,.25*n,.35*n),r.cyl(0,.25*n,0,.14*n,.12*n,.9*n,6,0),r.box(-.32*n,1.15*n,-.32*n,.32*n,1.25*n,.32*n),r.mat(S.SHOJI,2,0,i).hex("#fff0d0").box(-.22*n,1.25*n,-.22*n,.22*n,1.6*n,.22*n),r.mat(S.CONCRETE).hex("#8a867c"),r.hipRoof(-.32*n,-.32*n,.32*n,.32*n,1.6*n,.35*n,.12*n,1),r.reset(),s.light(t,1.4*n,e,Yt("#ffc880"),.7*n,4,i,{pool:1.4*n,halo:.35}),s.box(t-.36*n,0,e-.36*n,t+.36*n,1.9*n,e+.36*n)}var Tn=[-1190,-890,-600,-320,-40,250,560,830,975],In=[-1190,-905,-620,-340,-60,220,500,790,1e3,1190],ka=[14,24,24,24,24,24,24,24,16],wr=[14,24,24,24,24,24,24,24,24,14],P2={arterial:24,street:9,lane:5.5,alley:3.6},oe={xw:-627,xe:587,zn:-932,zs:527,R:95,y:9,half:7},ne={half:9,water:-2.3,bed:-3.6,promenade:6},jd={x:-600,z:220};function tp(s=1337){let t=new $t(s),e={seed:s,roads:[],blocks:[],lots:[],buildings:[],specials:[],bridges:[],nodes:[],edges:[],stations:[],plazas:[],rail:null,river:null},n=tc.map(d=>({...d,P:On[d.type]}));e.districts=n;let i=(d,p)=>{let g=null,x=1/0,m=d+(mf(d*.004,p*.004,11)-.5)*160,_=p+(mf(d*.004,p*.004,23)-.5)*160;for(let v of n){let y=(m-v.x)**2+(_-v.z)**2;y<x&&(x=y,g=v)}return g};e.districtAt=i;let r=[{kind:"yoyogi",x0:Tn[0],x1:Tn[1],z0:In[3],z1:In[5]},{kind:"shiba",x0:Tn[5],x1:Tn[6],z0:In[6],z1:In[7]},{kind:"asakusa",x0:Tn[6],x1:Tn[7],z0:In[0],z1:In[1]}],a=0,o=(d,p,g,x,m,_,v={})=>{let y={id:a++,axis:d,c:p,a0:g,a1:x,w:m,kind:_,...v};return d==="x"?(y.x0=g,y.x1=x,y.z0=p-m/2,y.z1=p+m/2):(y.z0=g,y.z1=x,y.x0=p-m/2,y.x1=p+m/2),e.roads.push(y),y};In.forEach((d,p)=>{let g=wr[p];d===In[4]?o("x",d,Tn[1],Tn[Tn.length-1],g,"arterial",{art:!0}):o("x",d,Tn[0],Tn[Tn.length-1],g,"arterial",{art:!0})}),Tn.forEach((d,p)=>{o("z",d,In[0],In[In.length-1],ka[p],"arterial",{art:!0})});let l=(d,p)=>e.roads.find(g=>g.axis===d&&Math.abs(g.c-p)<.1),c=[[-1215,650],[-1050,640],[-900,680],[-760,700],[-620,690],[-480,722],[-360,702],[-250,738],[-170,760],[-118,820],[-60,858],[80,878],[240,902],[420,890],[600,922],[760,952],[900,942],[1030,960]],h=[];for(let d=0;d<c.length-1;d++){let p=c[Math.max(0,d-1)],g=c[d],x=c[d+1],m=c[Math.min(c.length-1,d+2)],_=Math.hypot(x[0]-g[0],x[1]-g[1]),v=Math.max(2,Math.ceil(_/6));for(let y=0;y<v;y++){let b=y/v,w=b*b,M=w*b,T=(P,R,C,D)=>.5*(2*R+(-P+C)*b+(2*P-5*R+4*C-D)*w+(-P+3*R-3*C+D)*M);h.push([T(p[0],g[0],x[0],m[0]),T(p[1],g[1],x[1],m[1])])}}h.push(c[c.length-1]),e.river={pts:h,...ne},z2(e),e.rail=F2();for(let d of Aa){let p=U2(e.rail,d),g=O2(e.rail,p);e.stations.push({...d,s:p,x:g.x,z:g.z,dirx:g.dx,dirz:g.dz,len:150})}let f=[];for(let d=0;d<Tn.length-1;d++)for(let p=0;p<In.length-1;p++){let g=Tn[d]+ka[d]/2,x=Tn[d+1]-ka[d+1]/2,m=In[p]+wr[p]/2,_=In[p+1]-wr[p+1]/2;f.push({x0:g,x1:x,z0:m,z1:_,i:d,j:p})}let u=d=>({kind:"arterial",w:d});for(let d of f){let p=(d.x0+d.x1)/2,g=(d.z0+d.z1)/2,x=r.find(_=>p>_.x0&&p<_.x1&&g>_.z0&&g<_.z1),m={n:u(wr[d.j]),s:u(wr[d.j+1]),w:u(ka[d.i]),e:u(ka[d.i+1])};if(x&&x.kind==="yoyogi"){if(d.j===3){let _=bc(e,{x0:d.x0,x1:d.x1,z0:d.z0,z1:In[5]-wr[5]/2},i(p,g+140),m,t);_.type="park",_.special="yoyogi",_.sw={n:4,s:4,e:4,w:4},e.specials.push({kind:"yoyogi",block:_})}continue}if(x){let _=bc(e,d,i(p,g),m,t);_.type=x.kind==="asakusa"?"temple":"park",_.special=x.kind,_.sw={n:4,s:4,e:4,w:4},e.specials.push({kind:x.kind,block:_});continue}Ha(e,d,m,0,t,i,o)}for(let d of e.blocks)d.type==="urban"&&N2(e,d,t);D2(e);for(let d of e.lots){let p=Xd(d,e,new $t(L2(d.x0,d.z0,s)));p&&(d.b=p,p.lot=d,e.buildings.push(p))}return B2(e),k2(e),H2(e),e}function L2(s,t,e){return Math.floor(bn(Math.round(s*10),Math.round(t*10),e)*2147483647)}function bc(s,t,e,n,i){let r=e.type==="park"?On.residential:e.P,a=l=>l.kind==="arterial"?Math.max(4,r.sidewalk+1):l.kind==="street"?r.sidewalk:0,o={id:s.blocks.length,x0:t.x0,x1:t.x1,z0:t.z0,z1:t.z1,d:e,dtype:e.type==="park"?"residential":e.type,edges:n,sw:{n:a(n.n),s:a(n.s),e:a(n.e),w:a(n.w)},type:"urban",lots:[],seed:Math.floor(i.next()*1e9)};return s.blocks.push(o),o}function Ha(s,t,e,n,i,r,a){let o=(t.x0+t.x1)/2,l=(t.z0+t.z1)/2,c=r(o,l),h=c.type==="park"?"residential":c.type,f=On[h],u=t.x1-t.x0,d=t.z1-t.z0,p=f.block[1],g=f.block[0];if(u<=p&&d<=p||n>9||u<g*2+6&&d<g*2+6){let M=bc(s,t,c,e,i);(h==="residential"||h==="mixed")&&u*d<4200&&i.chance(.07)&&(M.type="pocketpark");return}let x=u/p>d/p||u>d*1.1?!0:d>u*1.1?!1:i.chance(.5),m=x?u:d,_;m>220&&n<2?_="street":h==="entertainment"||h==="oldtown"?_=i.chance(.3)?"alley":"lane":h==="residential"?_=i.chance(.15)?"alley":"lane":h==="neon"?_=i.chance(.55)?"street":i.chance(.5)?"lane":"alley":_=f.street,_==="alley"&&m<g*2&&(_="lane");let v=P2[_],y=Math.max(g,m*.32),b=Math.min(m-g-v,m*.68-v);if(b<=y){bc(s,t,c,e,i);return}let w=i.range(y,b);if(x){let M=t.x0+w,T=M+v,P=(M+T)/2;a("z",P,t.z0-e.n.w/2,t.z1+e.s.w/2,v,_);let R={kind:_,w:v};Ha(s,{x0:t.x0,x1:M,z0:t.z0,z1:t.z1},{...e,e:R},n+1,i,r,a),Ha(s,{x0:T,x1:t.x1,z0:t.z0,z1:t.z1},{...e,w:R},n+1,i,r,a)}else{let M=t.z0+w,T=M+v,P=(M+T)/2;a("x",P,t.x0-e.w.w/2,t.x1+e.e.w/2,v,_);let R={kind:_,w:v};Ha(s,{x0:t.x0,x1:t.x1,z0:t.z0,z1:M},{...e,s:R},n+1,i,r,a),Ha(s,{x0:t.x0,x1:t.x1,z0:T,z1:t.z1},{...e,n:R},n+1,i,r,a)}}function N2(s,t,e){let n=On[t.dtype],i={x0:t.x0+t.sw.w,x1:t.x1-t.sw.e,z0:t.z0+t.sw.n,z1:t.z1-t.sw.s};if(t.inner=i,t.type==="pocketpark")return;let r=n.lot[1],a=n.lot[0],o=t.dtype==="towers"||t.dtype==="harbor"?70:t.dtype==="office"||t.dtype==="upscale"?32:22,l=[i],c=[],h=0;for(;l.length&&h++<4e3;){let u=l.pop(),d=u.x1-u.x0,p=u.z1-u.z0,g=Math.min(d,p),x=Math.max(d,p);if(g<=o&&x<=r*1.3||d<=r&&p<=r||g<a*1.6){c.push(u);continue}let m;d>r*1.3&&p<=o*2.2?m=!0:p>r*1.3&&d<=o*2.2?m=!1:m=d>p;let _=m?d:p,v;(m?p:d)>o*2.2&&e.chance(0)&&(v=_/2),_>o*2.4&&!(m?d<=r*1.3:p<=r*1.3)&&Math.min(d,p)>o*2?v=e.chance(.5)?e.range(o*.7,o):_-e.range(o*.7,o):v=_*e.range(.38,.62),v=Qt(v,a*.8,_-a*.8),m?l.push({x0:u.x0,x1:u.x0+v,z0:u.z0,z1:u.z1},{x0:u.x0+v,x1:u.x1,z0:u.z0,z1:u.z1}):l.push({x0:u.x0,x1:u.x1,z0:u.z0,z1:u.z0+v},{x0:u.x0,x1:u.x1,z0:u.z0+v,z1:u.z1})}let f={arterial:4,street:3,lane:2,alley:1};for(let u of c){let d={n:Math.abs(u.z0-i.z0)<.01,s:Math.abs(u.z1-i.z1)<.01,w:Math.abs(u.x0-i.x0)<.01,e:Math.abs(u.x1-i.x1)<.01},p=null,g=-1;for(let v of["n","s","e","w"]){if(!d[v])continue;let y=f[t.edges[v].kind]+e.next()*.5;y>g&&(g=y,p=v)}let x=!p;if(!p){let v=u.z0-i.z0,y=i.z1-u.z1,b=u.x0-i.x0,w=i.x1-u.x1,M=Math.min(v,y,b,w);p=M===v?"n":M===y?"s":M===b?"w":"e"}let m=(d.n||d.s)&&(d.e||d.w),_={...u,block:t,front:p,touch:d,corner:m,interior:x,d:t.d,dtype:t.dtype,id:s.lots.length};s.lots.push(_),t.lots.push(_)}}function D2(s){let t=s.rail,e=[];for(let n of s.lots){let i=!0,r=oe.half+1.5,a=[{axis:"x",c:oe.xw,a0:oe.zn+oe.R,a1:oe.zs-oe.R},{axis:"x",c:oe.xe,a0:oe.zn+oe.R,a1:oe.zs-oe.R},{axis:"z",c:oe.zn,a0:oe.xw+oe.R,a1:oe.xe-oe.R},{axis:"z",c:oe.zs,a0:oe.xw+oe.R,a1:oe.xe-oe.R}];for(let o of a){let l=s.stations.some(c=>o.axis==="x"?Math.abs(c.x-o.c)<2&&n.z1>c.z-95&&n.z0<c.z+95:Math.abs(c.z-o.c)<2&&n.x1>c.x-95&&n.x0<c.x+95)?13:r;o.axis==="x"?n.x1>o.c-l&&n.x0<o.c+l&&n.z1>o.a0&&n.z0<o.a1&&((n.x0+n.x1)/2<o.c?n.x1=o.c-l:n.x0=o.c+l):n.z1>o.c-l&&n.z0<o.c+l&&n.x1>o.a0&&n.x0<o.a1&&((n.z0+n.z1)/2<o.c?n.z1=o.c-l:n.z0=o.c+l)}if((n.x1-n.x0<5||n.z1-n.z0<5)&&(i=!1),i){let o=Qd(n);for(let[l,c]of o)if(wc(t,l,c)<r){i=!1;break}}if(i){let o=ne.half+ne.promenade;for(let[l,c]of Qd(n))if(hn(s,l,c)<o){i=!1;break}}if(i)for(let o of s.stations){let l=o.side==="w"?o.x+30:o.side==="e"?o.x-30:o.x,c=o.side==="n"?o.z+30:o.side==="s"?o.z-30:o.z,h=(n.x0+n.x1)/2,f=(n.z0+n.z1)/2;if(Math.abs(h-l)<34&&Math.abs(f-c)<40){i=!1;break}}i?e.push(n):n.block.lots=n.block.lots.filter(o=>o!==n)}s.lots=e,e.forEach((n,i)=>n.id=i)}function Qd(s){let t=[],e=Math.max(2,Math.ceil((s.x1-s.x0)/4)),n=Math.max(2,Math.ceil((s.z1-s.z0)/4));for(let i=0;i<=e;i++)for(let r=0;r<=n;r++)i!==0&&i!==e&&r!==0&&r!==n||t.push([s.x0+(s.x1-s.x0)*i/e,s.z0+(s.z1-s.z0)*r/n]);return t.push([(s.x0+s.x1)/2,(s.z0+s.z1)/2]),t}function z2(s){let t=s.river.pts,e=-1210,n=560,i=2250,r=480,a=2048,o=448,l=[];for(let p=0;p<t.length-1;p++)l.push([t[p][0],t[p][1],t[p+1][0],t[p+1][1]]);let c=20,h=Math.ceil(i/c)+1,f=Array.from({length:h},()=>[]);for(let p of l){let g=Math.floor((Math.min(p[0],p[2])-40-e)/c),x=Math.floor((Math.max(p[0],p[2])+40-e)/c);for(let m=Math.max(0,g);m<=Math.min(h-1,x);m++)f[m].push(p)}let u=new Float32Array(a*o),d=new Uint8Array(a*o);for(let p=0;p<o;p++){let g=n+(p+.5)/o*r;for(let x=0;x<a;x++){let m=e+(x+.5)/a*i,_=f[Math.floor((m-e)/c)],v=1e9;for(let b of _){let w=Sc(m,g,b[0],b[1],b[2],b[3]);w<v&&(v=w)}let y=Math.min(v,60)-ne.half;u[p*a+x]=y,d[p*a+x]=Qt(Math.round(128+y*8),0,255)}}s.river.field={x0:e,z0:n,w:i,h:r,TW:a,TH:o,data:u,tex:d},s.river.segs=l,s.river.buckets={BW:c,list:f,x0:e}}function Sc(s,t,e,n,i,r){let a=i-e,o=r-n,l=a*a+o*o||1e-9,c=((s-e)*a+(t-n)*o)/l;return c=c<0?0:c>1?1:c,Math.hypot(s-e-a*c,t-n-o*c)}function bi(s,t,e){let n=s.river.field,i=(t-n.x0)/n.w*n.TW-.5,r=(e-n.z0)/n.h*n.TH-.5;if(i<0||r<0||i>=n.TW-1||r>=n.TH-1)return 50;let a=Math.floor(i),o=Math.floor(r),l=i-a,c=r-o,h=n.data,f=o*n.TW+a;return(h[f]*(1-l)+h[f+1]*l)*(1-c)+(h[f+n.TW]*(1-l)+h[f+n.TW+1]*l)*c}function hn(s,t,e){let n=s.river.buckets,i=Math.floor((t-n.x0)/n.BW);if(i<0||i>=n.list.length)return 999;let r=999;for(let a of n.list[i]){let o=Sc(t,e,a[0],a[1],a[2],a[3]);o<r&&(r=o)}return r}function F2(){let{xw:s,xe:t,zn:e,zs:n,R:i}=oe,r=[],a=(x,m)=>r.push([x,m]),o=(x,m,_,v)=>{for(let b=0;b<=24;b++){let w=_+(v-_)*b/24;a(x+Math.cos(w)*i,m+Math.sin(w)*i)}};a(s+i,e),a(t-i,e),o(t-i,e+i,-Math.PI/2,0),a(t,n-i),o(t-i,n-i,0,Math.PI/2),a(s+i,n),o(s+i,n-i,Math.PI/2,Math.PI),a(s,e+i),o(s+i,e+i,Math.PI,Math.PI*1.5);let l=[],c=[0],h=0;for(let x=1;x<r.length;x++)h+=Math.hypot(r[x][0]-r[x-1][0],r[x][1]-r[x-1][1]);let u=Math.round(h/2),d=0,p=0,g=x=>Math.hypot(r[x+1][0]-r[x][0],r[x+1][1]-r[x][1]);for(let x=0;x<u;x++){let m=x/u*h;for(;d<r.length-2&&m>p+g(d);)p+=g(d),d++;let _=g(d)||1,v=(m-p)/_;l.push([r[d][0]+(r[d+1][0]-r[d][0])*v,r[d][1]+(r[d+1][1]-r[d][1])*v]),x>0&&c.push(m)}return{pts:l,total:h,step:h/u,...oe}}function O2(s,t){let e=s.pts.length;t=(t%s.total+s.total)%s.total;let n=t/s.step,i=Math.floor(n)%e,r=(i+1)%e,a=n-Math.floor(n),o=s.pts[i],l=s.pts[r],c=l[0]-o[0],h=l[1]-o[1],f=Math.hypot(c,h)||1;return{x:o[0]+c*a,z:o[1]+h*a,dx:c/f,dz:h/f}}function U2(s,t){let{xw:e,xe:n,zn:i,zs:r}=oe,a=t.side==="w"?[e,t.at]:t.side==="e"?[n,t.at]:t.side==="n"?[t.at,i]:[t.at,r],o=0,l=1/0;return s.pts.forEach((c,h)=>{let f=(c[0]-a[0])**2+(c[1]-a[1])**2;f<l&&(l=f,o=h)}),o*s.step}function wc(s,t,e){let{xw:n,xe:i,zn:r,zs:a,R:o}=oe;if(t>n+40&&t<i-40&&e>r+40&&e<a-40||t<n-40||t>i+40||e<r-40||e>a+40)return 99;let l=Math.min(Math.max(t,n+o),i-o),c=Math.min(Math.max(e,r+o),a-o),h=t<n+o||t>i-o,f=e<r+o||e>a-o;return h&&f?Math.abs(Math.hypot(t-l,e-c)-o):Math.min(Math.abs(t-n),Math.abs(t-i),Math.abs(e-r),Math.abs(e-a))}function B2(s){for(let t of s.roads){let e=t.a1-t.a0,n=!1,i=0;for(let r=0;r<=e;r+=1){let a=t.a0+r,o=t.axis==="x"?a:t.c,l=t.axis==="x"?t.c:a,h=Math.min(bi(s,o,l),bi(s,t.axis==="x"?o:o-t.w/2,t.axis==="x"?l-t.w/2:l),bi(s,t.axis==="x"?o:o+t.w/2,t.axis==="x"?l+t.w/2:l))<1.5;if(h&&!n&&(n=!0,i=a),(!h||r>=e)&&n){n=!1;let f=i-2.5,u=a+2.5,d=t.axis==="x"?{x0:f,x1:u,z0:t.z0-.6,z1:t.z1+.6}:{x0:t.x0-.6,x1:t.x1+.6,z0:f,z1:u};s.bridges.push({...d,road:t,axis:t.axis,a0:f,a1:u})}}}}function k2(s){let t=s.nodes,e=(o,l)=>Math.round(o*2)+","+Math.round(l*2),n=new Map,i=(o,l)=>{let c=e(o,l),h=n.get(c);return h||(h={id:t.length,x:o,z:l,edges:[],roads:[],wx:0,wz:0,signal:!1},t.push(h),n.set(c,h)),h},r=s.roads.filter(o=>o.axis==="x"),a=s.roads.filter(o=>o.axis==="z");for(let o of s.roads)o.stops=[];for(let o of r)for(let l of a)if(l.c>=o.a0-.5&&l.c<=o.a1+.5&&o.c>=l.a0-.5&&o.c<=l.a1+.5){let c=i(l.c,o.c);c.wx=Math.max(c.wx,l.w),c.wz=Math.max(c.wz,o.w),c.roads.includes(o)||c.roads.push(o),c.roads.includes(l)||c.roads.push(l),o.stops.push({t:l.c,n:c}),l.stops.push({t:o.c,n:c})}for(let o of s.roads){let l=o.axis==="x"?i(o.a0,o.c):i(o.c,o.a0),c=o.axis==="x"?i(o.a1,o.c):i(o.c,o.a1);o.stops.find(h=>h.n===l)||o.stops.push({t:o.a0,n:l}),o.stops.find(h=>h.n===c)||o.stops.push({t:o.a1,n:c});for(let h of[l,c])h.roads.includes(o)||h.roads.push(o),o.axis==="x"?h.wz=Math.max(h.wz,o.w):h.wx=Math.max(h.wx,o.w);o.stops.sort((h,f)=>h.t-f.t),o.stops=o.stops.filter((h,f,u)=>f===0||h.n!==u[f-1].n);for(let h=0;h<o.stops.length-1;h++){let f=o.stops[h].n,u=o.stops[h+1].n;if(f===u)continue;let d={id:s.edges.length,a:f,b:u,road:o,len:Math.abs(o.stops[h+1].t-o.stops[h].t)};s.edges.push(d),f.edges.push(d),u.edges.push(d)}}for(let o of t){let l=o.roads.filter(f=>f.kind==="arterial"||f.kind==="street"),c=l.some(f=>f.axis==="x"),h=l.some(f=>f.axis==="z");o.signal=c&&h&&o.edges.length>=3,o.major=o.roads.some(f=>f.kind==="arterial"),o.phase=bn(Math.round(o.x),Math.round(o.z),5)*60,o.scramble=Math.abs(o.x-jd.x)<1&&Math.abs(o.z-jd.z)<1}}function H2(s){let t=ae.chunk,e=Math.ceil((ae.x1-ae.x0+80)/t),n=Math.ceil((ae.z1-ae.z0)/t);s.chunkGrid={C:t,nx:e,nz:n,x0:ae.x0,z0:ae.z0};let i=[];for(let o=0;o<n;o++)for(let l=0;l<e;l++)i.push({i:l,j:o,id:o*e+l,x0:ae.x0+l*t,z0:ae.z0+o*t,x1:ae.x0+(l+1)*t,z1:ae.z0+(o+1)*t,blocks:[],lots:[],roads:[],nodes:[],edges:[],bridges:[]});s.chunks=i;let r=(o,l)=>{let c=Qt(Math.floor((o.x0-ae.x0)/t),0,e-1),h=Qt(Math.floor((o.x1-ae.x0)/t),0,e-1),f=Qt(Math.floor((o.z0-ae.z0)/t),0,n-1),u=Qt(Math.floor((o.z1-ae.z0)/t),0,n-1);for(let d=f;d<=u;d++)for(let p=c;p<=h;p++)l(i[d*e+p])},a=(o,l)=>{let c=Qt(Math.floor((o-ae.x0)/t),0,e-1),h=Qt(Math.floor((l-ae.z0)/t),0,n-1);return i[h*e+c]};s.chunkAt=a;for(let o of s.blocks)a((o.x0+o.x1)/2,(o.z0+o.z1)/2).blocks.push(o);for(let o of s.lots)a((o.x0+o.x1)/2,(o.z0+o.z1)/2).lots.push(o);for(let o of s.roads)r(o,l=>l.roads.push(o));for(let o of s.nodes)a(o.x,o.z).nodes.push(o);for(let o of s.edges)a((o.a.x+o.b.x)/2,(o.a.z+o.b.z)/2).edges.push(o);for(let o of s.bridges)a((o.x0+o.x1)/2,(o.z0+o.z1)/2).bridges.push(o)}var ps=8,Tc=-1320,Ec=-1320,Tr=300,Of=330,Ac=class s{constructor(t){this.city=t,this.cells=new Array(Tr*Of),this.chunks=new Map,this.stamp=1,this.tmp=[]}_cellRange(t){let e=Math.max(0,Math.floor((t.x0-Tc)/ps)),n=Math.min(Tr-1,Math.floor((t.x1-Tc)/ps)),i=Math.max(0,Math.floor((t.z0-Ec)/ps)),r=Math.min(Of-1,Math.floor((t.z1-Ec)/ps));return[e,n,i,r]}_insert(t){t._s=0;let[e,n,i,r]=this._cellRange(t);for(let a=i;a<=r;a++)for(let o=e;o<=n;o++){let l=a*Tr+o;(this.cells[l]||(this.cells[l]=[])).push(t)}}_remove(t){let[e,n,i,r]=this._cellRange(t);for(let a=i;a<=r;a++)for(let o=e;o<=n;o++){let l=this.cells[a*Tr+o];if(!l)continue;let c=l.indexOf(t);c>=0&&(l[c]=l[l.length-1],l.pop())}}addStatic(t){this._insert(t)}addChunk(t,e){for(let n of e)this._insert(n);return this.chunks.set(t,e),t}removeChunk(t){let e=this.chunks.get(t);if(e){for(let n of e)this._remove(n);this.chunks.delete(t)}}query(t,e,n,i){let r=this.tmp;r.length=0;let a=++this.stamp,o=Math.max(0,Math.floor((t-Tc)/ps)),l=Math.min(Tr-1,Math.floor((n-Tc)/ps)),c=Math.max(0,Math.floor((e-Ec)/ps)),h=Math.min(Of-1,Math.floor((i-Ec)/ps));for(let f=c;f<=h;f++)for(let u=o;u<=l;u++){let d=this.cells[f*Tr+u];if(d)for(let p=0;p<d.length;p++){let g=d[p];g._s!==a&&(g._s=a,!(g.x1<t||g.x0>n||g.z1<e||g.z0>i)&&r.push(g))}}return r}onBridge(t,e){for(let n of this.city.bridges)if(t>n.x0&&t<n.x1&&e>n.z0&&e<n.z1)return!0;return!1}baseHeight(t,e){return t>ae.coastX?-6:e>560&&e<1040&&bi(this.city,t,e)<0&&!this.onBridge(t,e)?ne.bed:0}inRiver(t,e){return e>560&&e<1040&&bi(this.city,t,e)<0&&!this.onBridge(t,e)}static top(t,e,n){if(t.t===1){let i;switch(t.d){case 0:i=(e-t.x0)/(t.x1-t.x0);break;case 1:i=(t.x1-e)/(t.x1-t.x0);break;case 2:i=(n-t.z0)/(t.z1-t.z0);break;default:i=(t.z1-n)/(t.z1-t.z0)}return i=i<0?0:i>1?1:i,t.y0+(t.y1-t.y0)*i}return t.y1}groundAt(t,e,n,i=.18){let r=this.baseHeight(t,e),a=this.query(t-i,e-i,t+i,e+i),o=r===ne.bed;for(let l of a){if(l.t===2){if(l.y1>n||G2(t,e,l.ax,l.az,l.bx,l.bz)>(l.r+i)*(l.r+i))continue;l.y1>r&&(r=l.y1);continue}if(t<l.x0-i||t>l.x1+i||e<l.z0-i||e>l.z1+i||o&&l.m===9)continue;let c;l.t===1?c=s.top(l,Er(t,l.x0,l.x1),Er(e,l.z0,l.z1)):c=l.y1,c<=n&&c>r&&(r=c)}return r}pushOut(t,e,n,i,r){let a=!1,o=this.inRiver(t.x,t.z);for(let c=0;c<3;c++){let h=this.query(t.x-i-.1,t.z-i-.1,t.x+i+.1,t.z+i+.1),f=!1;for(let u of h){if(u.t===2){if(u.y1<=e+r||u.y0>=e+n)continue;let v=ep(t.x,t.z,u.ax,u.az,u.bx,u.bz),y=t.x-v[0],b=t.z-v[1],w=Math.hypot(y,b),M=i+u.r;w<M&&w>1e-6&&(t.x=v[0]+y/w*M,t.z=v[1]+b/w*M,f=!0);continue}if(o&&u.m===9)continue;let d=u.y1;if(u.t===1&&(d=s.top(u,Er(t.x,u.x0,u.x1),Er(t.z,u.z0,u.z1))),d<=e+r||u.y0>=e+n)continue;let p=Er(t.x,u.x0,u.x1),g=Er(t.z,u.z0,u.z1),x=t.x-p,m=t.z-g,_=x*x+m*m;if(!(_>=i*i)){if(_>1e-10){let v=Math.sqrt(_);t.x=p+x/v*i,t.z=g+m/v*i}else{let v=t.x-u.x0,y=u.x1-t.x,b=t.z-u.z0,w=u.z1-t.z,M=Math.min(v,y,b,w);M===v?t.x=u.x0-i:M===y?t.x=u.x1+i:M===b?t.z=u.z0-i:t.z=u.z1+i}f=!0}}if(!f)break;a=!0}let l=ae;return t.x<l.x0+2&&(t.x=l.x0+2,a=!0),t.x>l.coastX-.4&&(t.x=l.coastX-.4,a=!0),t.z<l.z0+2&&(t.z=l.z0+2,a=!0),t.z>l.z1-2&&(t.z=l.z1-2,a=!0),a}ceilingAt(t,e,n,i=.25){let r=1/0,a=this.query(t-i,e-i,t+i,e+i);for(let o of a)o.t!==2&&(t<o.x0-i*.5||t>o.x1+i*.5||e<o.z0-i*.5||e>o.z1+i*.5||o.y0>n&&o.y0<r&&(r=o.y0));return r}ray(t,e,n,i,r,a,o){let l=t+i*o,c=n+a*o,h=this.query(Math.min(t,l)-.5,Math.min(n,c)-.5,Math.max(t,l)+.5,Math.max(n,c)+.5),f=o,u=this.inRiver(t,n);for(let p of h){if(u&&p.m===9||p.t===2&&p.r<.1||p.y1-p.y0<.3&&p.t!==1)continue;let g=W2(t,e,n,i,r,a,p.x0,p.y0,p.z0,p.x1,p.t===1?Math.max(p.y0,p.y1):p.y1,p.z1);g>=0&&g<f&&(f=g)}let d=this.baseHeight(t,n);if(r<-1e-4){let p=(d+.05-e)/r;p>=0&&p<f&&(f=p)}return f}};function Er(s,t,e){return s<t?t:s>e?e:s}function ep(s,t,e,n,i,r){let a=i-e,o=r-n,l=a*a+o*o||1e-9,c=((s-e)*a+(t-n)*o)/l;return c=c<0?0:c>1?1:c,[e+a*c,n+o*c]}function G2(s,t,e,n,i,r){let a=ep(s,t,e,n,i,r);return(s-a[0])**2+(t-a[1])**2}function W2(s,t,e,n,i,r,a,o,l,c,h,f){let u=-1/0,d=1/0,p=[[s,n,a,c],[t,i,o,h],[e,r,l,f]];for(let[g,x,m,_]of p){if(Math.abs(x)<1e-9){if(g<m||g>_)return-1;continue}let v=(m-g)/x,y=(_-g)/x;if(v>y){let b=v;v=y,y=b}if(v>u&&(u=v),y<d&&(d=y),u>d)return-1}return d<0?-1:u<0?0:u}var It=.14,ms="#c8402a";function np(s,t,e){let n={yoyogi:X2,shiba:Y2,asakusa:K2}[s.kind];n&&n(s.block,t,e,new $t(s.block.seed))}function Uf(s){return{x0:s.x0+s.sw.w,z0:s.z0+s.sw.n,x1:s.x1-s.sw.e,z1:s.z1-s.sw.s}}function Bf(s,t,e,n,i=It+.02,r="#ffffff"){s.reset().mat(n,0,Ne).hex(r);for(let a=0;a<t.length-1;a++){let[o,l]=t[a],[c,h]=t[a+1],f=c-o,u=h-l,d=Math.hypot(f,u)||1,p=-u/d*e/2,g=f/d*e/2,x=f/d*e/2,m=u/d*e/2;s.quad(o-p-x,i,l-g-m,o+p-x,i,l+g-m,c+p+x,i,h+g+m,c-p+x,i,h-g+m,o/3,l/3,c/3,h/3)}}function ip(s,t,e,n){for(let i of s)for(let r=0;r<i.pts.length-1;r++)if(Sc(t,e,i.pts[r][0],i.pts[r][1],i.pts[r+1][0],i.pts[r+1][1])<i.w/2+n)return!0;return!1}function kf(s,t,e,n,i,r=It){let a=s.mb,o=n.range(.9,1.5),l=(i==="pine"?6:5)*o;a.at(t,r,e,n.next()*6.28).mat(S.BARK).hex("#4a3a2c").cyl(0,0,0,.3*o,.18*o,l,5,0);let c=i==="pine"?["#2c4628","#35502e","#28402a"]:i==="cherry"?["#f6c6d3","#f2b6c8","#f9d6e0"]:["#3e6a2c","#4a7834","#36602a","#527f3a","#2f5426"];a.mat(i==="cherry"?S.BLOSSOM:S.FOLIAGE,0,Sn);let h=i==="pine"?3:2;for(let f=0;f<h;f++){let u=n.next()*6.28,d=f===0?0:n.range(.8,1.6)*o;i==="pine"?a.hex(n.pick(c)).blob(Math.cos(u)*d,l-.6+f*1.1*o,Math.sin(u)*d,2.2*o,.8*o,2*o,6,3,.25,t*7+e*3+f|0):a.hex(n.pick(c)).blob(Math.cos(u)*d,l+n.range(0,1.2)*o,Math.sin(u)*d,n.range(2.4,3.2)*o,n.range(2,2.8)*o,n.range(2.4,3.2)*o,6,4,.28,t*7+e*3+f|0)}a.reset(),s.box(t-.3*o,r,e-.3*o,t+.3*o,r+l,e+.3*o)}function Rc(s,t,e,n,i,r,a,o={}){let l=s.mb,c=new jt(t,e,n),h=o.base||1.2,f=o.col||ms,u=o.wall||"#efe8dc",d=o.roof||S.ROOF_TILE_GREY,p=o.roofC||"#ffffff";l.at(t,0,e,n).white(),l.mat(S.STONE_PATH).hex("#a8a296").box(-i/2-1,0,-r/2-1,i/2+1,h,r/2+1,{tile:2}),c.box(s,-i/2-1,0,-r/2-1,i/2+1,h,r/2+1),l.box(-i/4,0,r/2+1,i/4,h*.5,r/2+1+h),c.ramp(s,-i/4,r/2+1,i/4,r/2+1+h*1.6,h,0,"+z"),l.mat(S.F_BLANK).hex(u).box(-i/2+.6,h,-r/2+.6,i/2-.6,h+a,r/2-.6),c.box(s,-i/2+.6,h,-r/2+.6,i/2-.6,h+a,r/2-.6);let g=Math.max(2,Math.round(i/4));for(let y=0;y<g;y++){let b=-i/2+.6+(i-1.2)*(y+.5)/g;l.mat(S.SHOJI,o.lit?1.2:0,0,.1).hex("#fff2dc").box(b-(i-1.2)/g/2+.25,h,r/2-.62,b+(i-1.2)/g/2-.25,h+a*.8,r/2-.58,{sides:4,top:!1})}l.mat(S.PAINT).hex(f);let x=Math.max(2,Math.round(i/3.2));for(let y=0;y<=x;y++){let b=-i/2+i*y/x;for(let w of[-r/2,r/2])l.cyl(b,h,w,.32,.3,a,8,0)}let m=Math.max(1,Math.round(r/3.2));for(let y=1;y<m;y++)for(let b of[-i/2,i/2])l.cyl(b,h,-r/2+r*y/m,.32,.3,a,8,0);l.box(-i/2-.4,h+a-.6,-r/2-.4,i/2+.4,h+a,r/2+.4),l.hex("#2e7a5a").box(-i/2-.8,h+a,-r/2-.8,i/2+.8,h+a+.5,r/2+.8);let _=o.roofH||Math.min(i,r)*.45,v=o.over||2.6;return l.mat(d).hex(p),Cc(l,-i/2-v,-r/2-v,i/2+v,r/2+v,h+a+.5,1.4,1.6),l.hipRoof(-i/2-v+1.6,-r/2-v+1.6,i/2+v-1.6,r/2+v-1.6,h+a+1.9,_,0,3),l.mat(S.ROOF_TILE_GREY).hex("#404448"),i>=r&&l.box(-i/2-v+1.6+(r+2*v-3.2)/2,h+a+1.9+_-.1,-.35,i/2+v-1.6-(r+2*v-3.2)/2,h+a+1.9+_+.6,.35),l.reset(),h+a+1.9+_}function Cc(s,t,e,n,i,r,a,o){let l=[[t,e],[n,e],[n,i],[t,i]],c=[[t+o,e+o],[n-o,e+o],[n-o,i-o],[t+o,i-o]];for(let h=0;h<4;h++){let f=(h+1)%4;s.quad(l[f][0],r+.25,l[f][1],l[h][0],r+.25,l[h][1],c[h][0],r+a,c[h][1],c[f][0],r+a,c[f][1],0,0,Math.hypot(l[f][0]-l[h][0],l[f][1]-l[h][1])/3,a/2),s.quad(l[h][0],r+.25,l[h][1],l[f][0],r+.25,l[f][1],c[f][0],r,c[f][1],c[h][0],r,c[h][1])}for(let h=0;h<4;h++){let f=(h+1)%4;s.quad(l[h][0],r,l[h][1],l[f][0],r,l[f][1],l[f][0],r+.25,l[f][1],l[h][0],r+.25,l[h][1])}}function V2(s,t,e,n=5,i=9){let r=s.mb,a=1,o=i;r.at(t,0,e,0).mat(S.STONE_PATH).hex("#a8a296").box(-o/2-1.5,0,-o/2-1.5,o/2+1.5,a,o/2+1.5,{tile:2}),s.box(t-o/2-1.5,0,e-o/2-1.5,t+o/2+1.5,a,e+o/2+1.5),s.box(t-o/2,a,e-o/2,t+o/2,a+40,e+o/2);for(let l=0;l<n;l++){let c=l===0?4.4:3.2;r.mat(S.PAINT).hex(ms).box(-o/2,a,-o/2,o/2,a+c,o/2),r.mat(S.SHOJI,1,0,.15).hex("#ffe8c8");for(let[f,u,d]of[[0,o/2+.01,0],[0,-o/2-.01,Math.PI],[o/2+.01,0,Math.PI/2],[-o/2-.01,0,-Math.PI/2]])r.at(t+f,0,e+u,d).box(-o*.18,a+.4,0,o*.18,a+c*.75,.02,{sides:4,top:!1});r.at(t,0,e,0);let h=2.4-l*.12;r.mat(S.PAINT).hex("#e8e0c8").box(-o/2-.3,a+c-.4,-o/2-.3,o/2+.3,a+c,o/2+.3),r.mat(S.ROOF_TILE_GREY).hex("#ffffff"),Cc(r,-o/2-h,-o/2-h,o/2+h,o/2+h,a+c,1.3,h+.1),a+=c+1.1,o*=.88}r.mat(S.ROOF_TILE_GREY).hex("#ffffff").hipRoof(-o/2-1,-o/2-1,o/2+1,o/2+1,a-1.1,2.2,0,2),r.mat(S.METAL).hex("#8a7a40").cyl(0,a+1,0,.25,.15,9,6,1);for(let l=0;l<9;l++)r.cyl(0,a+2+l*.8,0,.6,.6,.12,8,3);r.reset(),s.light(t,6,e+i,Yt("#ffd6a0"),2,16,.05,{pool:6,halo:0}),s.gb.wallPool(t,a/2,e+i/2+.1,0,1,i,a,Yt("#ffb070"),.25,.05)}function Ic(s,t,e,n,i,r,a,o={}){let l=s.mb,c=new jt(t,e,n);l.at(t,0,e,n).mat(S.STONE_PATH).hex("#a8a296").box(-i/2,0,-r/2,i/2,.4,r/2,{tile:2}),l.mat(S.PAINT).hex(o.col||ms);let h=[-i/2+.5,-i/6,i/6,i/2-.5];for(let f of h)for(let u of[-r/2+.5,0,r/2-.5])l.cyl(f,.4,u,.4,.36,a*.48,8,0),c.box(s,f-.4,0,u-.4,f+.4,a*.48,u+.4);l.mat(S.F_BLANK).hex("#3a2a22");for(let f of[-1,1])l.box(f>0?i/6+.4:-i/2+.5,.4,-r/2+.6,f>0?i/2-.5:-i/6-.4,a*.45,-r/2+1.2),c.box(s,f>0?i/6+.4:-i/2+.5,.4,-r/2+.6,f>0?i/2-.5:-i/6-.4,a*.45,r/2-.6);l.mat(S.PAINT).hex(o.col||ms).box(-i/2-.4,a*.48,-r/2-.4,i/2+.4,a*.48+.8,r/2+.4),l.mat(S.ROOF_TILE_GREY).hex("#ffffff"),Cc(l,-i/2-2,-r/2-2,i/2+2,r/2+2,a*.48+.8,1.2,2),o.upper!==!1?(l.mat(S.PAINT).hex(o.col||ms).box(-i/2+1,a*.48+1.6,-r/2+1,i/2-1,a*.8,r/2-1),l.mat(S.SHOJI,.9,0,.12).hex("#ffe6c0").box(-i/2+2,a*.52+1.6,r/2-.99,i/2-2,a*.76,r/2-.98,{sides:4,top:!1}),l.mat(S.ROOF_TILE_GREY).hex("#ffffff"),Cc(l,-i/2-1.5,-r/2-1.5,i/2+1.5,r/2+1.5,a*.8,1.3,2.2),l.hipRoof(-i/2+.7,-r/2+.7,i/2-.7,r/2-.7,a*.8+1.3,a*.2,0,3)):l.hipRoof(-i/2+0,-r/2+0,i/2,r/2,a*.48+2,a*.25,0,3),l.reset()}function X2(s,t,e,n){let i=t.mb,r=Uf(s),a=(r.x0+r.x1)/2,o={precinct:{x0:a-48,x1:a+48,z0:r.z0+22,z1:r.z0+118},pond:{x:r.x0+70,z:r.z1-110,rx:28,rz:18},lawn:{x0:a+30,x1:r.x1-10,z0:r.z1-170,z1:r.z1-20}},l=[{pts:[[a,r.z1+4],[a,o.precinct.z1]],w:11,layer:S.GRAVEL},{pts:[[r.x1+4,(r.z0+r.z1)/2-40],[a+30,(r.z0+r.z1)/2-40],[a,(r.z0+r.z1)/2-20]],w:7,layer:S.GRAVEL},{pts:[[a,r.z1-70],[o.pond.x+30,o.pond.z+4],[o.pond.x-32,o.pond.z+26],[r.x0-4,o.pond.z+40]],w:5,layer:S.STONE_PATH},{pts:[[a,r.z1-60],[a+50,r.z1-100],[a+60,r.z1-150],[a+30,r.z1-190],[a,r.z1-200]],w:4.5,layer:S.STONE_PATH},{pts:[[r.x0-4,(r.z0+r.z1)/2-60],[a-50,(r.z0+r.z1)/2-50],[a,(r.z0+r.z1)/2-30]],w:5,layer:S.GRAVEL}];for(let p of l)Bf(i,p.pts,p.w,p.layer,It+.02+(p.layer===S.STONE_PATH?.01:0),p.layer===S.GRAVEL?"#f0ece4":"#ffffff");i.reset().mat(S.GRASS,0,Ne).hex("#c8e0a8").flat(o.lawn.x0,o.lawn.z0,o.lawn.x1,o.lawn.z1,It+.01,4);{let{x:p,z:g,rx:x,rz:m}=o.pond,_=20;i.reset().mat(S.WATER_DARK,0,Ne|fe).hex("#40525c");for(let w=0;w<_;w++){let M=w/_*Math.PI*2,T=(w+1)/_*Math.PI*2;i.quad(p,It+.03,g,p+Math.cos(T)*x,It+.03,g+Math.sin(T)*m,p+Math.cos(T)*x,It+.03,g+Math.sin(T)*m,p+Math.cos(M)*x,It+.03,g+Math.sin(M)*m)}i.mat(S.STONE_PATH).hex("#8a867c");for(let w=0;w<_;w++){let M=w/_*Math.PI*2,T=(w+1)/_*Math.PI*2,P=[p+Math.cos(M)*(x+1.2),g+Math.sin(M)*(m+1.2)],R=[p+Math.cos(T)*(x+1.2),g+Math.sin(T)*(m+1.2)],C=[p+Math.cos(M)*x,g+Math.sin(M)*m],D=[p+Math.cos(T)*x,g+Math.sin(T)*m];i.quad(C[0],It+.25,C[1],D[0],It+.25,D[1],R[0],It+.25,R[1],P[0],It+.25,P[1]),i.wall(D[0],D[1],C[0],C[1],It,It+.25,0,0,1,.1)}i.mat(S.PAINT).hex(ms);let v=p-4,y=g-m-2,b=g+m+2;for(let w=0;w<10;w++){let M=w/10,T=(w+1)/10,P=It+.3+Math.sin(M*Math.PI)*1.4,R=It+.3+Math.sin(T*Math.PI)*1.4,C=y+(b-y)*M,D=y+(b-y)*T;i.mat(S.WOOD).hex("#8a6440").quad(v-1.2,P,C,v-1.2,R,D,v+1.2,R,D,v+1.2,P,C),i.mat(S.PAINT).hex(ms).beam(v-1.2,P+.9,C,v-1.2,R+.9,D,.1,.1).beam(v+1.2,P+.9,C,v+1.2,R+.9,D,.1,.1),t.ramp(v-1.2,It,Math.min(C,D),v+1.2,Math.max(P,R),Math.max(C,D),R>P?2:3)}for(let w=0;w<_;w++){let M=w/_*Math.PI*2,T=(w+1)/_*Math.PI*2,P=p+Math.cos(M)*(x+.3),R=g+Math.sin(M)*(m+.3),C=p+Math.cos(T)*(x+.3),D=g+Math.sin(T)*(m+.3);Math.abs((P+C)/2-v)<2||t.seg(P,R,C,D,0,1,.3)}l.push({pts:[[p-x-4,g],[p+x+4,g]],w:m*2+6})}let c=o.precinct;i.reset().mat(S.GRAVEL,0,Ne).hex("#f4f0e8").flat(c.x0,c.z0,c.x1,c.z1,It+.02,3);let h=(p,g,x,m)=>{i.reset().mat(S.F_BLANK).hex("#7a5a3e").box(p,It,g,x,It+3.6,m),i.mat(S.ROOF_TILE_GREEN).hex("#ffffff").gableRoof(p,g,x,m,It+3.6,1.2,x-p>m-g,.9,3),t.box(p,0,g,x,It+4.8,m)},f=7;h(c.x0,c.z0,c.x1,c.z0+1.6),h(c.x0,c.z0,c.x0+1.6,c.z1),h(c.x1-1.6,c.z0,c.x1,c.z1),h(c.x0,c.z1-1.6,a-f,c.z1),h(a+f,c.z1-1.6,c.x1,c.z1),Ic(t,a,c.z1-.8,0,f*2+2,7,11,{col:"#7a5a3e",upper:!1}),Rc(t,a,c.z0+22,0,30,18,6.5,{col:"#6e4e34",wall:"#e8dcc4",roof:S.ROOF_TILE_GREEN,roofH:7,over:3.4,lit:!0}),Rc(t,a,c.z0+50,0,22,10,5,{col:"#6e4e34",wall:"#e8dcc4",roof:S.ROOF_TILE_GREEN,roofH:4.5,over:2.8,lit:!0,base:.8});for(let p of[-1,1]){let g=a+p*26,x=c.z0+72;cn(t,g,x,"zelkova",1.9,It),i.reset().mat(S.WHITE).hex("#e8dcc0").cyl(g,It+1.6,x,.55,.55,.12,8,0),Os(t,a+p*10,c.z0+66,1.4,.05),Os(t,a+p*10,c.z1-10,1.4,.05)}for(let p of[-6,-2,2,6])Un(t,a+p,It+5.2,c.z0+56.2,.05,1.3,"lantern");Ba(t,a,r.z1-12,0,12,12,"#6a5444"),Ba(t,a,c.z1+60,0,13,13.5,"#6a5444"),Ba(t,a,c.z1+14,0,10,10,"#6a5444");{let p=c.z1+70,g=p+26,x=["#e8e0d0","#c8402a","#2a4a8a","#e8c040","#f0f0f0","#3a7a4a"];for(let m of[-1,1]){let _=a+m*8.6;i.reset().mat(S.WOOD).hex("#5a4030").box(_-.9,It,p,_+.9,It+.6,g);for(let v=0;v<3;v++)for(let y=0;y<15;y++){let b=p+1+y*1.65+v%2*.8;b>g-.8||(i.mat(S.PAINT).hex(x[(y*3+v*5+(m>0?1:0))%x.length]),i.at(_,It+.6+v*1.15+.55,b,0),i.box(-.55,-.55,-.75,.55,.55,.75),i.reset())}t.box(_-.9,0,p,_+.9,It+4.2,g)}}for(let p=c.z1+4;p<r.z1-6;p+=18)for(let g of[-1,1])p>c.z1+68&&p<c.z1+98||Os(t,a+g*7.2,p,1.2,.05+n.next()*.1);for(let p of l.slice(1,5))for(let g=0;g<p.pts.length-1;g++){let[x,m]=p.pts[g],[_,v]=p.pts[g+1],y=Math.hypot(_-x,v-m);for(let b=8;b<y-4;b+=26){let w=x+(_-x)*b/y,M=m+(v-m)*b/y,T=-(v-m)/y,P=(_-x)/y,R=(b/26|0)%2?1:-1;Ln(t,w+T*R*(p.w/2+.6),M+P*R*(p.w/2+.6),Math.atan2(-T*R,-P*R),"classic",.05+n.next()*.15)}}for(let p=0;p<8;p++)$n(i,o.lawn.x0+8+p*9,o.lawn.z1+2,Math.PI);ds(t,r.x1-2,(r.z0+r.z1)/2-46,-Math.PI/2,2);let u=(p,g)=>p>c.x0-6&&p<c.x1+6&&g>c.z0-6&&g<c.z1+6||p>o.lawn.x0&&p<o.lawn.x1&&g>o.lawn.z0&&g<o.lawn.z1||((p-o.pond.x)/(o.pond.rx+6))**2+((g-o.pond.z)/(o.pond.rz+6))**2<1?!0:ip(l,p,g,3.5),d=8.5;for(let p=r.x0+4;p<r.x1-3;p+=d)for(let g=r.z0+4;g<r.z1-3;g+=d){let x=p+n.range(-3,3),m=g+n.range(-3,3);if(u(x,m)||n.chance(.18))continue;let _=n.next();kf(t,x,m,n,_<.25?"pine":"broad")}for(let p=o.lawn.x0+6;p<o.lawn.x1;p+=14)for(let g of[o.lawn.z0+4,o.lawn.z1-4])cn(t,p+n.range(-2,2),g,"cherry",n.range(1.1,1.4),It)}function Y2(s,t,e,n){let i=t.mb,r=Uf(s),a=r.x1-120,o=r.z0+140;q2(t,a,o,200),i.reset().mat(S.PLAZA,0,Ne).hex("#ffffff").flat(a-34,o-30,a+34,o+42,It+.02,4);let l=r.x0+70,c=r.z0+130;Rc(t,l,c,0,30,24,8,{roof:S.ROOF_TILE_GREY,roofH:9,over:3.6,lit:!0,base:2}),Ic(t,l,r.z1-8,0,20,10,18);let h=[{pts:[[l,r.z1+4],[l,c+16]],w:9,layer:S.STONE_PATH},{pts:[[a,r.z1+4],[a,o+42]],w:9,layer:S.PLAZA},{pts:[[l,(c+r.z1)/2+20],[a-34,o+20]],w:6,layer:S.STONE_PATH},{pts:[[r.x1+4,o],[a+34,o]],w:7,layer:S.PLAZA}];for(let u of h)Bf(i,u.pts,u.w,u.layer,It+.025);for(let u=c+20;u<r.z1-14;u+=12)for(let d of[-1,1])Os(t,l+d*6,u,1,.05+n.next()*.1);for(let u=0;u<24;u++){let d=l-30+u%12*1.4,p=c+30+Math.floor(u/12)*1.6;i.reset().mat(S.CONCRETE).hex("#9a968e").cyl(d,It,p,.22,.18,.7,6,0),i.blob(d,It+.85,p,.17,.2,.17,6,4,0,u),i.mat(S.PAINT).hex("#d02a20").cyl(d,It+.45,p,.25,.2,.22,6,0),i.mat(S.PAINT).hex("#f0e8d8"),i.beam(d,It+1.15,p,d+.01,It+1.5,p+.01,.02,.02)}for(let u of h)for(let d=0;d<u.pts.length-1;d++){let[p,g]=u.pts[d],[x,m]=u.pts[d+1],_=Math.hypot(x-p,m-g);for(let v=6;v<_-3;v+=22){let y=p+(x-p)*v/_,b=g+(m-g)*v/_,w=-(m-g)/_,M=(x-p)/_;for(let T of[-1,1])Ln(t,y+w*T*(u.w/2+.6),b+M*T*(u.w/2+.6),Math.atan2(-w*T,-M*T),"classic",.05+n.next()*.15)}}let f=(u,d)=>Math.abs(u-a)<38&&d>o-34&&d<o+46||Math.abs(u-l)<26&&Math.abs(d-c)<22||Math.abs(u-l)<18&&d>r.z1-18||u>l-32&&u<l-12&&d>c+28&&d<c+34||wc(e.rail,u,d)<12?!0:ip(h,u,d,3);for(let u=r.x0+4;u<r.x1-3;u+=9)for(let d=r.z0+4;d<r.z1-3;d+=9){let p=u+n.range(-3,3),g=d+n.range(-3,3);if(f(p,g)||n.chance(.3))continue;let x=n.next();kf(t,p,g,n,x<.25?"cherry":x<.4?"pine":"broad")}}function q2(s,t,e,n){let i=s.mb,r=m=>m<150?3.6+18*Math.pow(1-m/150,2):3.6-(m-150)*.045,a=[];for(let m=0;m<=170;m+=m<30?5:6)a.push(m);let o=m=>Math.floor(m/25)%2===0?"#e8501e":"#f2f0ea";i.reset();let l=(m,_,v,y,b,w,M)=>i.beam(t+m,_,e+v,t+y,b,e+w,M,M);for(let m=0;m<a.length-1;m++){let _=a[m],v=a[m+1],y=r(_),b=r(v),w=o((_+v)/2);i.mat(S.PAINT,.55,0,0).hex(w);let M=_<60?1.4:.9,T=C=>[[-C,-C],[C,-C],[C,C],[-C,C]],P=T(y),R=T(b);for(let C=0;C<4;C++)l(P[C][0],_,P[C][1],R[C][0],v,R[C][1],M);for(let C=0;C<4;C++){let D=(C+1)%4;l(P[C][0],_,P[C][1],R[D][0],v,R[D][1],.35),l(P[D][0],_,P[D][1],R[C][0],v,R[C][1],.35),l(R[C][0],v,R[C][1],R[D][0],v,R[D][1],.45)}}i.mat(S.PAINT,.55,0,0).hex("#e8501e");for(let m=0;m<4;m++){let _=r(0),v=[[-_,-_],[_,-_],[_,_],[-_,_]],y=v[m],b=v[(m+1)%4];for(let w=0;w<8;w++){let M=w/8,T=(w+1)/8,P=18+Math.sin(M*Math.PI)*9,R=18+Math.sin(T*Math.PI)*9,C=r(P),D=r(R),F=C/_,I=D/_;l((y[0]+(b[0]-y[0])*M)*F,P-9,(y[1]+(b[1]-y[1])*M)*F,(y[0]+(b[0]-y[0])*T)*I,R-9,(y[1]+(b[1]-y[1])*T)*I,.8)}}let c=(m,_,v)=>{i.mat(S.F_GLASS_DARK,0,fe,1).hex("#ffffff");let y=_*2/3.4,b=v/3.4;i.wall(t+_,e-_,t-_,e-_,m,m+v,0,0,y/4,b/4),i.wall(t+_,e+_,t+_,e-_,m,m+v,0,0,y/4,b/4),i.wall(t-_,e+_,t+_,e+_,m,m+v,0,0,y/4,b/4),i.wall(t-_,e-_,t-_,e+_,m,m+v,0,0,y/4,b/4),i.mat(S.WHITE,2.4,0,0).hex("#fff2dc"),i.box(t-_-.05,m+.4,e-_-.05,t+_+.05,m+1,e+_+.05,{top:!1}),i.mat(S.PAINT).hex("#f2f0ea").box(t-_-.4,m-1,e-_-.4,t+_+.4,m,e+_+.4,{bottom:!0}),i.box(t-_-.4,m+v,e-_-.4,t+_+.4,m+v+.8,e+_+.4)};c(90,r(90)+2.5,8),c(150,r(150)+1.6,5),i.mat(S.PAINT,.55,0,0).hex("#f2f0ea").cyl(t,170,e,1.2,.8,14,6,1),i.hex("#e8501e").cyl(t,184,e,.7,.3,n-184,6,1),i.reset();let h=Yt("#ff2a1a");for(let m of[n,170,152,96])s.light(t,m+.5,e,h,1,1,0,{always:!0,pool:0,halo:1.6,haloI:1.2});for(let[m,_]of[[-1,-1],[1,-1],[1,1],[-1,1]])s.light(t+m*22,2,e+_*22,Yt("#ffb060"),3,30,0,{pool:8,halo:1.2,haloI:.6}),s.box(t+m*21.6-1.6,0,e+_*21.6-1.6,t+m*21.6+1.6,30,e+_*21.6+1.6);i.mat(S.F_GLASS_TEAL,0,0,.9).hex("#ffffff");let f=t-16,u=t+16,d=e-12,p=e+12,g=15;i.wall(u,d,f,d,0,g,0,0,32/3.4/4,g/3.4/4),i.wall(u,p,u,d,0,g,0,0,24/3.4/4,g/3.4/4),i.wall(f,p,u,p,0,g,0,0,32/3.4/4,g/3.4/4),i.wall(f,d,f,p,0,g,0,0,24/3.4/4,g/3.4/4),i.mat(S.ROOF_CONCRETE).white().flat(f,d,u,p,g,6),s.box(f,0,d,u,g,p);let x=kt.company&&kt.company[3];x&&s.sb.reset().mat(0,1.6,0,.1).white().sign(t,g-3.2,p+.05,14,14/x.aspect,0,x)}function K2(s,t,e,n){let i=t.mb,r=t.sb,a=Uf(s),o=Math.round((a.x0+a.x1)/2+12),l=a.z1-6,c=a.z1-120,h=a.z0+50;Bf(i,[[o,a.z1+4],[o,h+18]],9,S.STONE_PATH,It+.02),i.reset().mat(S.STONE_PATH,0,Ne).hex("#e8e4dc").flat(o-40,h+16,o+40,c-6,It+.015,3),Ic(t,o,l,0,13,8,12,{upper:!1});{let p=kt.lantern[1];r.reset().at(o,2,l,0).mat(0,1,0,0).white(),r.cylUV(0,0,0,.9,1.75,.9,3.6,12,p.u0,p.v0,p.u1,p.v1),r.reset(),i.reset().mat(S.METAL).hex("#1a1a1a").cyl(o,2-.15,l,1,1,.25,12,3).cyl(o,2+3.55,l,1,1,.25,12,3),i.reset(),t.light(o,2+1.8,l+2.5,Yt("#ff6a3a"),2.2,10,0,{pool:4.5,halo:2.2,haloI:.5})}let f=d=>{let p=o+d*5.5,g=5.5;for(let x=l-12;x>c+12;x-=4.2){let m=d>0?p:p-g,_=d>0?p+g:p,v=d>0?-Math.PI/2:Math.PI/2,y=jt.forRect({x0:m,z0:x-4,x1:_,z1:x},d>0?"w":"e");y.use(i).mat(S.F_BLANK).hex("#f0e8dc").box(0,It,-g,4,It+3.6,0,{top:!1}),i.mat(n.chance(.5)?S.G_SHOP:S.G_WOODSHOP,0,0,n.range(.5,1)).white().wall(.2,.01,3.8,.01,It,It+2.6,0,0,1,1),i.mat(S.ROOF_TILE_GREY).white().gableRoof(-.1,-g-.2,4.1,.4,It+3.6,1,!0,.2,3),i.mat(S.PAINT).hex(ms).box(-.05,It+2.6,-.1,4.05,It+3,.05),i.reset(),t.box(Math.min(m,_),0,x-4,Math.max(m,_),It+4.6,x);let b=kt.kanban[Math.floor(n.next()*kt.kanban.length)];r.reset(),y.use(r).mat(0,.9,0,.1).white().sign(2,It+2.62,.08,3.4,3.4/b.aspect>.4?.4:3.4/b.aspect,0,b),r.reset(),Un(t,y.wx(.3,.4),It+2,y.wz(.3,.4),.05+n.next()*.1,.8),y.light(t,2,It+2.2,1,Yt("#ffd8a8"),1.2,6,.05,{pool:2.4,halo:0})}};f(1),f(-1);for(let d=l-16;d>c+14;d-=20){i.reset().mat(S.METAL).hex("#3a3a3a"),i.beam(o-5.3,It+5.4,d,o+5.3,It+5.4,d,.15,.15);for(let p=-2;p<=2;p++)Un(t,o+p*1.8,It+4.3,d,.05,.9,"lantern")}Ic(t,o,c,0,22,11,20),Rc(t,o,h,0,34,28,9,{roof:S.ROOF_TILE_GREY,roofH:12,over:4.5,lit:!0,base:2.2}),i.reset().mat(S.METAL).hex("#4a4038").cyl(o,It,h+34,1.4,1.6,1.2,8,1),i.cyl(o,It+1.2,h+34,.4,.4,.8,6,0),i.hipRoof(o-1.2,h+32.8,o+1.2,h+35.2,It+2,.9,.3,1),t.box(o-1.6,0,h+32.4,o+1.6,2.6,h+35.6),V2(t,o-30,c-30,5,9);for(let d of[-1,1])Os(t,o+d*12,h+30,1.8,.05);let u=(d,p)=>Math.abs(d-o)<16&&p>c-10||Math.abs(d-o)<44&&p>h-26&&p<c+8||Math.abs(d-(o-30))<10&&Math.abs(p-(c-30))<10||wc(e.rail,d,p)<12;for(let d=a.x0+4;d<a.x1-3;d+=9)for(let p=a.z0+4;p<a.z1-3;p+=9){let g=d+n.range(-3,3),x=p+n.range(-3,3);if(u(g,x)||n.chance(.35))continue;let m=n.next();m<.3?cn(t,g,x,"ginkgo",n.range(1.2,1.6),It):kf(t,g,x,n,m<.55?"pine":m<.75?"cherry":"broad")}for(let d=h+18;d<c-8;d+=16)for(let p of[-1,1])Ln(t,o+p*40,d,p>0?-Math.PI/2:Math.PI/2,"lantern",.05+n.next()*.1)}var Pc=2.4,Ut=oe.y,Ae=oe.y-1.2,he=oe.y+1.1,sp=76,Rt={x0:-9,x1:8,o0:7.6,o1:10.4};function Hf(s,t){let e=s.rail.total;for(let n of s.stations){let i=Math.abs(t-n.s);if(i=Math.min(i,e-i),i<sp+2)return n}return null}function Gf(s,t,e,n=1){let i=s.chunkAt(t,e);for(let r of i.roads)if(t>r.x0-n&&t<r.x1+n&&e>r.z0-n&&e<r.z1+n)return!0;return!1}function Z2(s){let t=s.rail,e=t.pts,n=e.length,i=[],r=0,a=o=>{let l=e[o%n],c=e[(o+1)%n],h=c[0]-l[0],f=c[1]-l[1],u=Math.hypot(h,f);return[h/u,f/u]};for(;r<n;){let o=a(r),l=r+1,c=!!Hf(s,r*t.step);for(;l<n;){let u=a(l);if(Math.abs(u[0]-o[0])+Math.abs(u[1]-o[1])>1e-4||!!Hf(s,l*t.step)!==c||l-r>40)break;l++}let h=e[r],f=e[l%n];i.push({ax:h[0],az:h[1],bx:f[0],bz:f[1],dx:o[0],dz:o[1],s0:r*t.step,s1:l*t.step,station:c,straight:l-r>1||Math.abs(o[0])>.9999||Math.abs(o[1])>.9999}),r=l}return i}function rp(s,t){let e=t.mb,n=oe.half,i=Z2(s);s.railRuns=i;for(let a of i){let o=-a.dz,l=a.dx,c=Math.hypot(a.bx-a.ax,a.bz-a.az),h=(m,_)=>[m===0?a.ax+o*_:a.bx+o*_,m===0?a.az+l*_:a.bz+l*_],f=a.straight?0:.05,u=a.ax-a.dx*f,d=a.az-a.dz*f,p=a.bx+a.dx*f,g=a.bz+a.dz*f,x=(m,_)=>[m===0?u+o*_:p+o*_,m===0?d+l*_:g+l*_];e.reset().white(),e.mat(S.CONCRETE).hex("#b4b0a8");for(let[m,_]of[[-n,-4.4],[4.4,n]]){let v=x(0,m),y=x(1,m),b=x(1,_),w=x(0,_);e.quad(v[0],Ut,v[1],w[0],Ut,w[1],b[0],Ut,b[1],y[0],Ut,y[1],0,0,1,c/4)}e.mat(S.RAIL_TRACK).white();for(let m of[-Pc,Pc]){let _=x(0,m-2),v=x(1,m-2),y=x(1,m+2),b=x(0,m+2);e.quad(_[0],Ut-.02,_[1],b[0],Ut-.02,b[1],y[0],Ut-.02,y[1],v[0],Ut-.02,v[1],0,a.s0/4,1,a.s0/4+c/4),e.mat(S.METAL).hex("#9aa0a6");for(let w of[-.533,.533]){let M=m+w,T=x(0,M-.035),P=x(1,M-.035),R=x(1,M+.035),C=x(0,M+.035);e.quad(T[0],Ut+.16,T[1],C[0],Ut+.16,C[1],R[0],Ut+.16,R[1],P[0],Ut+.16,P[1]),e.hex("#4a4440").quad(P[0],Ut,P[1],T[0],Ut,T[1],T[0],Ut+.16,T[1],P[0],Ut+.16,P[1]),e.quad(C[0],Ut,C[1],R[0],Ut,R[1],R[0],Ut+.16,R[1],C[0],Ut+.16,C[1]),e.hex("#9aa0a6")}e.mat(S.RAIL_TRACK).white()}e.mat(S.CONCRETE).hex("#a29e96");{let m=x(0,-n),_=x(1,-n),v=x(1,n),y=x(0,n);e.wall(_[0],_[1],m[0],m[1],Ae,Ut,0,0,c/4,.3),e.wall(y[0],y[1],v[0],v[1],Ae,Ut,0,0,c/4,.3),e.hex("#7e7a74").quad(m[0],Ae,m[1],_[0],Ae,_[1],v[0],Ae,v[1],y[0],Ae,y[1],0,0,c/4,3)}if(!a.station){e.mat(S.CONCRETE).hex("#bcb8b0");for(let m of[-1,1]){let _=m*n,v=m*(n-.3),y=x(0,_),b=x(1,_),w=x(1,v),M=x(0,v),T=Ut+1.2;m>0?(e.wall(y[0],y[1],b[0],b[1],Ut,T,0,0,c/4,.3),e.wall(w[0],w[1],M[0],M[1],Ut,T,0,0,c/4,.3)):(e.wall(b[0],b[1],y[0],y[1],Ut,T,0,0,c/4,.3),e.wall(M[0],M[1],w[0],w[1],Ut,T,0,0,c/4,.3)),e.quad(y[0],T,y[1],b[0],T,b[1],w[0],T,w[1],M[0],T,M[1]),t.seg(a.ax+o*m*(n-.15),a.az+l*m*(n-.15),a.bx+o*m*(n-.15),a.bz+l*m*(n-.15),Ae,T,.18)}}if(a.straight&&(Math.abs(a.dx)>.999||Math.abs(a.dz)>.999))t.box(Math.min(a.ax,a.bx)-Math.abs(o)*n,Ae,Math.min(a.az,a.bz)-Math.abs(l)*n,Math.max(a.ax,a.bx)+Math.abs(o)*n,Ut,Math.max(a.az,a.bz)+Math.abs(l)*n);else for(let m=0;m<=c;m+=1.6){let _=a.ax+a.dx*m,v=a.az+a.dz*m;for(let y=-n+1.2;y<=n-1.2+1e-6;y+=2.3){let b=_+o*y,w=v+l*y;t.box(b-1.25,Ae,w-1.25,b+1.25,Ut,w+1.25)}}}let r=s.rail;for(let a=0;a<r.total;a+=20){let o=Hf(s,a),l=Math.floor(a/r.step),c=r.pts[l%r.pts.length],h=r.pts[(l+1)%r.pts.length],f=h[0]-c[0],u=h[1]-c[1],d=Math.hypot(f,u),p=f/d,g=u/d,x=-g,m=p,_=Math.atan2(-g,p);if(o||Gf(s,c[0],c[1],1.5)||(e.at(c[0],0,c[1],_).mat(S.CONCRETE).hex("#aaa69e"),e.box(-.9,0,-1.2,.9,Ae-.9,1.2,{tile:4}),e.box(-1,Ae-.9,-oe.half+.5,1,Ae,oe.half-.5,{tile:4,bottom:!0}),e.reset(),new jt(c[0],c[1],_).box(t,-.9,-1,-1.2,.9,Ae,1.2)),Math.round(a/20)%2===0){e.at(c[0],0,c[1],_).mat(S.METAL).hex("#7a8088");let v=o?[-4.2,4.2]:[-(oe.half-.6),oe.half-.6];for(let y of v)e.box(-.12,Ut,y-.12,.12,Ut+6.2,y+.12);e.box(-.08,Ut+5.6,v[0],.08,Ut+5.8,v[1]),e.reset();for(let y of v)t.box(c[0]+x*y-.15,Ut,c[1]+m*y-.15,c[0]+x*y+.15,Ut+6.2,c[1]+m*y+.15)}}e.reset().mat(S.METAL).hex("#2a2a2a");for(let a of i){let o=-a.dz,l=a.dx;for(let c of[-Pc,Pc])e.beam(a.ax+o*c,Ut+5.3,a.az+l*c,a.bx+o*c,Ut+5.3,a.bz+l*c,.03,.03),e.beam(a.ax+o*c,Ut+5.75,a.az+l*c,a.bx+o*c,Ut+5.75,a.bz+l*c,.025,.025)}for(let a of s.stations)J2(s,t,a)}function J2(s,t,e){let n=t.mb,i=t.sb,r=e.dirx,a=e.dirz,o=Math.atan2(-a,r),l=new jt(e.x,e.z,o),c=(m=0)=>(n.at(e.x,m,e.z,o),n),h=(m,_,v,y,b,w,M=!0)=>{n.box(m,_,v,y,b,w),M&&l.box(t,m,_,v,y,b,w)},f=sp;c().white(),n.mat(S.CONCRETE).hex("#aaa69e");for(let m of[-1,1]){let _=m>0?7:-13,v=m>0?13:-7,y=m>0?Rt.o0:-Rt.o1,b=m>0?Rt.o1:-Rt.o0;h(-f,Ae,_,Rt.x0,Ut,v),h(Rt.x1,Ae,_,f,Ut,v),h(Rt.x0,Ae,_,Rt.x1,Ut,Math.min(y,b)===y?y:b),m>0?h(Rt.x0,Ae,Rt.o1,Rt.x1,Ut,13):h(Rt.x0,Ae,-Rt.o0,Rt.x1,Ut,-7)}n.mat(S.PLAZA).hex("#c8c6c0");for(let m of[-1,1]){let _=m>0?4:-11.6,v=m>0?11.6:-4,y=m>0?Rt.o0:-Rt.o1,b=m>0?Rt.o1:-Rt.o0;h(-f+4,Ut,_,Rt.x0,he,v),h(Rt.x1,Ut,_,f-4,he,v),h(Rt.x0,Ut,_,Rt.x1,he,y),h(Rt.x0,Ut,b,Rt.x1,he,v);let w=m>0?4.5:-4.8,M=m>0?4.8:-4.5;n.mat(S.TACTILE).hex("#f0c419").box(-f+4,he,w,f-4,he+.01,M,{sides:0}),n.mat(S.WHITE).hex("#e8e8e8").box(-f+4,he,m>0?4:-4.15,f-4,he+.01,m>0?4.15:-4,{sides:0}),n.mat(S.PLAZA).hex("#c8c6c0"),n.mat(S.F_BLANK).hex("#d8d4cc");let T=m>0?11.6:-12,P=m>0?12:-11.6;h(-f,Ut,T,f,he+1.3,P),n.mat(S.METAL).hex("#9aa4ac");let R=m>0?Rt.o0:-Rt.o1,C=m>0?Rt.o1:-Rt.o0;h(Rt.x0,he,R-.05,Rt.x1,he+1.05,R+.05),h(Rt.x0,he,C-.05,Rt.x1,he+1.05,C+.05),h(Rt.x0-.1,he,R,Rt.x0,he+1.05,C);let D=.14,F=he,I=Math.round((F-D)/.18);n.mat(S.CONCRETE).hex("#c4c0b8");for(let V=0;V<I;V++){let X=Rt.x0+(Rt.x1-Rt.x0)*V/I,$=Rt.x0+(Rt.x1-Rt.x0)*(V+1)/I,et=D+(F-D)*V/I,Mt=D+(F-D)*(V+1)/I;n.quad(X,et,R,X,et,C,X,Mt,C,X,Mt,R),n.flat(X,Math.min(R,C),$,Math.max(R,C),Mt,2)}n.hex("#a8a49c");for(let V of[R,C])(V===R?-1:1)<0?n.quad(Rt.x1,D,V,Rt.x0,D,V,Rt.x0,D+.3,V,Rt.x1,F,V):n.quad(Rt.x0,D,V,Rt.x1,D,V,Rt.x1,F,V,Rt.x0,D+.3,V);l.ramp(t,Rt.x0,R,Rt.x1,C,D,F,"+x"),n.mat(S.METAL).hex("#b8c0c6");for(let V of[R+.08,C-.08])n.beam(Rt.x0,D+.95,V,Rt.x1,F+.95,V,.05,.05);n.mat(S.METAL).hex("#8a9298");let H=m>0?3.8:-12.2,G=m>0?12.2:-3.8;for(let V=-60;V<=60;V+=12){if(V>Rt.x0-1&&V<Rt.x1+1)continue;let X=m*10.9;h(V-.15,he,X-.15,V+.15,he+3.6,X+.15)}n.mat(S.ROOF_METAL).hex("#9aa2a8").box(-62,he+3.6,H,62,he+3.85,G,{bottom:!0});for(let V=-56;V<=56;V+=8)n.mat(S.WHITE,1.5,0,.05).hex("#f4f8ff").box(V-1.4,he+3.5,m*7.8-.1,V+1.4,he+3.58,m*7.8+.1,{bottom:!0}),V%16===0&&l.light(t,V,he+3.4,m*7.8,Yt("#eef4ff"),2.2,11,.05,{pool:4.5,groundY:he+.01,halo:.4,haloI:.4});let B=li["station_"+e.id];if(B){i.at(e.x,0,e.z,o).mat(0,1.6,0,.05).white();for(let V of[-40,-16,24,48])i.sign(V,he+2.35,m*8.9,2.4,.6,m>0?Math.PI:0,B,!0),n.mat(S.METAL).hex("#555"),n.box(V-.9,he+2.95,m*8.9-.02,V-.88,he+3.6,m*8.9+.02),n.box(V+.88,he+2.95,m*8.9-.02,V+.9,he+3.6,m*8.9+.02);i.reset()}n.mat(S.WOOD).hex("#8a6a4a");for(let V of[-30,12,36])h(V-1.2,he,m*10.6-.25,V+1.2,he+.45,m*10.6+.25);n.mat(S.PAINT).hex("#d84030"),h(-50,he,m*11-.4,-49,he+1.85,m*11+.4),n.mat(S.WHITE,2.2,Oe).hex("#e8eef8").box(-49.9,he+.9,m*11-.42,-49.1,he+1.7,m*11+.42,{top:!1})}n.mat(S.F_BLANK).hex("#d0ccc4");for(let m=-36;m<=36;m+=6)for(let _ of[-9,0,9])_!==0&&m>Rt.x0-2&&m<Rt.x1+1||(c().mat(S.WHITE,1.5,0,0).hex("#f0f4ff").box(m-1.2,Ae-.06,_-.25,m+1.2,Ae-.02,_+.25,{bottom:!0,top:!1}),m%12===0&&_!==0&&l.light(t,m,Ae-.3,_,Yt("#eef2ff"),2,10,0,{pool:4.2,groundY:.16,halo:.35,haloI:.3}));c().mat(S.F_BLANK).hex("#e4e0d8"),h(-40,0,-13.4,40,Ae,-13),i.at(e.x,0,e.z,o).mat(0,1.4,0,0).white();for(let m=-34;m<=34;m+=5.5){let _=kt.poster[Math.abs(Math.round(m*3+e.s))%kt.poster.length];i.sign(m,1.2,-12.98,1.4,1.9,0,_)}i.reset(),c().mat(S.METAL).hex("#c8ccd0");for(let m of[-1,1])for(let _=0;_<6;_++){let v=m*(1.8+_*1.6);Math.abs(v)>12.4||(h(-14.5,.14,v-.2,-12.5,1.15,v+.2),n.mat(S.WHITE,2.4,Oe).hex(_%2?"#40ff80":"#ffffff").box(-12.75,1.15,v-.12,-12.5,1.2,v+.12),n.mat(S.METAL).hex("#c8ccd0"))}c().mat(S.CONCRETE).hex("#aaa69e");for(let m=-f+6;m<=f-6;m+=15)for(let _ of[-12.6,0,12.6]){if(Math.abs(_)>1&&m>Rt.x0-2.5&&m<Rt.x1+1)continue;let v=l.wx(m,_),y=l.wz(m,_);Gf(s,v,y,.8)||h(m-.6,0,_-.6,m+.6,Ae,_+.6)}let u=li["stationbig_"+e.id];u&&(i.at(e.x,0,e.z,o).mat(0,2.2,Oe,0).white(),i.sign(0,Ae+.2,13.06,16,16/u.aspect,Math.PI,u,!1),i.sign(0,Ae+.2,-13.06,16,16/u.aspect,0,u,!1),i.reset(),l.light(t,0,Ae+1.5,15.5,Yt("#c8ffd8"),2.2,14,0,{pool:6,halo:0,always:!0,poolI:.3}));let d=t.rng,p=(m,_)=>[l.wx(m,_),l.wz(m,_)],g=(m,_)=>{let[v,y]=p(m,_);return Gf(s,v,y,2)?null:[v,y]};for(let[m,_]of[[-24,22],[24,22],[-24,40],[24,40],[-8,46],[10,46]]){let v=g(m,_);v&&(n.reset().mat(S.CONCRETE).hex("#8a8680").box(v[0]-1,.14,v[1]-1,v[0]+1,.55,v[1]+1),t.box(v[0]-1,0,v[1]-1,v[0]+1,.55,v[1]+1),cn(t,v[0],v[1],d.chance(.5)?"zelkova":"cherry",1.1,.55))}for(let[m,_]of[[-14,30],[14,30]]){let v=g(m,_);v&&Ln(t,v[0],v[1],o,"classic",.05)}for(let[m,_,v]of[[-6,26,0],[6,26,0],[0,36,Math.PI]]){let y=g(m,_);y&&$n(n,y[0],y[1],o+v)}let x=g(-14,18);if(x){let[m,_]=x;n.reset().mat(S.STONE_PATH).hex("#9a968c").box(m-.8,.14,_-.5,m+.8,1.2,_+.5),n.at(m,1.2,_,o+Math.PI/2).mat(S.METAL).hex("#5a4a32"),n.blob(0,.45,0,.55,.32,.25,6,4,.05,3),n.blob(.55,.85,0,.2,.22,.18,6,4,.05,4),n.box(.6,.85,-.15,.85,.95,.15);for(let[v,y]of[[-.35,-.15],[-.35,.15],[.35,-.15],[.35,.15]])n.box(v-.05,0,y-.05,v+.05,.4,y+.05);n.reset(),t.box(m-.8,0,_-.5,m+.8,2.2,_+.5)}for(let m=-3;m<=3;m++){let _=g(m*2.5,14.5);_&&uc(n,_[0],_[1])}}var lp=.14,$2={house:.75,apaato:.9,izakaya:.85,machiya:.8,pencil:.6,commercial:.55,warehouse:.9,apartment:.55,konbini:.25,hotel:.4,office:.3,dept:.25,tower:.12},j2=new Set(["house","apaato","izakaya","machiya","pencil","commercial","warehouse"]),Q2=new Set([S.F_APT_BALCONY,S.F_APT_CORRIDOR,S.F_WOOD_MACHIYA]),Bn={sides:14,bottom:!0},Us={sides:14},tv={sides:14,top:!1},ap={sides:4,bottom:!0};function Ve(s,t){let e=oc[t];return e&&e.length?e[Math.floor(s.next()*e.length)]:null}function gs(s,t,e,n,i,r,a,o,l,c=1,h=.012){if(!t)return;let f=a*o/2,u=-r*o/2,d=e+r*h,p=i+a*h;s.mat(0,0,0,c),s.quad(d-f,n-l/2,p-u,d+f,n-l/2,p+u,d+f,n+l/2,p+u,d-f,n+l/2,p-u,t.u0,t.v0,t.u1,t.v1)}function kn(s,t,e,n,i,r,a,o,l=1,c=0){if(!t)return;let h=Math.cos(o),f=Math.sin(o),u=h*r/2,d=f*r/2,p=f*a/2,g=-h*a/2;s.mat(0,0,c,l),s.quad(e-u-p,n,i-d-g,e+u-p,n,i+d-g,e+u+p,n,i+d+g,e-u+p,n,i-d+g,t.u0,t.v0,t.u1,t.v1)}function cp(s,t,e){for(let n of s.lots)n.b&&ev(n.b,t,e);for(let n of s.blocks)hv(n,t,e);for(let n of s.edges)fv(n,t,e,s);for(let n of s.nodes)uv(n,t,e)}function ev(s,t,e){if(!s.shells.length)return;let n=new $t(s.seed^27947),i=Qt(($2[s.type]??.5)+n.range(-.15,.15),0,1),r=j2.has(s.type),a={b:s,d:t,rng:n,old:i,small:r,city:e,mossy:(s.dt==="oldtown"||s.dt==="residential")&&i>.5};a.sillCol=n.pick(["#d8d4cc","#c8c4bc","#b8b4ac","#e2ded6"]),a.frameCol=n.pick(["#c0c4c8","#a8acb0","#8a8e92","#d0d0cc","#5a5650"]),a.grilles=r&&n.chance(.55),a.shutters=(s.type==="house"||s.type==="apaato")&&n.chance(.75),a.hoods=(s.type==="house"||s.type==="apaato"||s.type==="izakaya")&&n.chance(.5),a.louvres=(s.type==="office"||s.type==="hotel")&&n.chance(.35),a.pipeCol=n.pick(["#8a8a86","#c8c4b8","#5a5048","#9aa0a0","#d8d4c8"]);let o=s.fp;a.nbr=[];for(let l of s.lot.block.lots){let c=l.b;if(!(!c||c===s))for(let h of c.shells)h.x1>o.x0-3&&h.x0<o.x1+3&&h.z1>o.z0-3&&h.z0<o.z1+3&&a.nbr.push(h)}for(let l of s.shells){let c=Lf(l),h=l.y0<.5;for(let f of s.shells)f!==l&&a.nbr.push(f);for(let f of c){if(!f.M||f.len<.8||(f.yaw=Math.atan2(f.nx,f.nz),f.dx=f.nz,f.dz=-f.nx,f.front=f.k===s.front,f.hidden=nv(a,l,f),f.hidden>=.99))continue;let u=f.M.meta;u.curtain?rv(a,l,f):u.ribbons?av(a,l,f):u.wins&&!Q2.has(f.f.L)&&sv(a,l,f),h&&f.hidden<.5&&lv(a,l,f),cv(a,l,f,h)}a.nbr.length-=s.shells.length-1,l.pitched||ov(a,l,h)}}function nv(s,t,e){let n=0,i=5,r=t.y0+1.5;for(let a=0;a<i;a++){let o=(a+.5)/i*e.len,l=e.ax+e.dx*o+e.nx*1.2,c=e.az+e.dz*o+e.nz*1.2;for(let h of s.nbr)if(!(r<h.y0||r>h.y1)&&l>h.x0&&l<h.x1&&c>h.z0&&c<h.z1){n++;break}}return n/i}function iv(s,t,e,n){let i=t.ax+t.dx*e+t.nx*1.2,r=t.az+t.dz*e+t.nz*1.2;for(let a of s.nbr)if(n>=a.y0&&n<=a.y1&&i>a.x0&&i<a.x1&&r>a.z0&&r<a.z1)return!0;return!1}function sv(s,t,e){let{d:n,rng:i,b:r}=s,a=n.mb,o=r.type==="house"||r.type==="apaato"||r.type==="apartment"||r.type==="izakaya",l=s.sillCol,c=s.frameCol,h=42,f=0;Id(t,e,(u,d,p,g,x,m,_)=>{if(f++>600)return;let v=(d-e.ax)*e.dx+(p-e.az)*e.dz,y=(g-e.ax)*e.dx+(x-e.az)*e.dz;if(e.hidden>0&&m<12&&iv(s,e,(v+y)/2,m))return;let b=y-v,w=_-m;if(b<.3||w<.3)return;let M=bn(Math.round(d*10),Math.round(p*10),Math.round(m*10));a.at(e.ax,0,e.az,e.yaw),u.kind==="office"||u.kind==="shop"||u.kind==="karaoke"?a.mat(S.METAL).hex(c).box(v-.04,m-.06,0,y+.04,m-.005,.07,ap):a.mat(S.CONCRETE).hex(l).box(v-.08,m-.09,0,y+.08,m-.02,.11,ap),a.mat(S.METAL).hex(c);let T=.035;a.quad(v-T,_,T,y+T,_,T,y+T,_+T,T,v-T,_+T,T),a.quad(v,_,0,y,_,0,y,_,T,v,_,T),a.quad(v-T,m-.02,T,v,m-.02,T,v,_,T,v-T,_,T),a.quad(v,m,T,v,m,0,v,_,0,v,_,T),a.quad(y,m-.02,T,y+T,m-.02,T,y+T,_,T,y,_,T),a.quad(y,m,0,y,m,T,y,_,T,y,_,0);let P=m<9;if(u.kind==="home"){if(s.shutters&&w>.7?(a.mat(S.METAL).hex("#b8b8b0").rbox(v-.06,_+.04,0,y+.06,_+.3,.17,.03,1,.02),M<.5&&a.box(y+.04,m-.02,0,y+Math.min(.5,b*.35),_+.04,.12,Us),M>.82&&a.hex("#a8a8a0").box(v,m,.03,y,_,.06,Us)):s.hoods&&w>.5&&(a.mat(S.METAL).hex("#9a9a94"),a.quad(v-.1,_+.3,0,y+.1,_+.3,0,y+.1,_+.18,.38,v-.1,_+.18,.38),a.quad(v-.1,_+.18,.38,y+.1,_+.18,.38,y+.1,_+.3,0,v-.1,_+.3,0),a.box(v-.1,_+.13,.36,y+.1,_+.18,.39,Bn)),s.grilles&&P&&b<2.2&&M>.3){a.mat(S.METAL).hex("#d0d0cc");let R=Math.max(3,Math.round(b/.12));for(let C=0;C<=R;C++){let D=v+b*C/R;a.box(D-.012,m-.02,.1,D+.012,_+.02,.124,C===0||C===R?Us:tv)}a.box(v-.02,_-.03,.04,y+.02,_+.02,.13,Bn),a.box(v-.02,m-.03,.04,y+.02,m+.02,.13,Bn)}if(o&&!e.front&&M>.86&&m>3){let R=v+b/2,C=m-.75;a.mat(S.METAL).hex("#6a6e72").box(R-.38,C-.05,0,R+.38,C,.34,Bn),hp(a,R,C,0),gs(n.gm,Ve(i,"rust"),e.ax+e.dx*R,C-.9,e.az+e.dz*R,e.nx,e.nz,.6,1.8,.5*s.old)}if(M>.05&&M<.1&&P){a.mat(S.WOOD).hex("#6a4a30").box(v+.05,m-.32,.1,y-.05,m-.1,.36,Bn),a.reset().mat(S.FOLIAGE,0,16).hex(i.pick(["#4a7a3a","#5a8a3a","#3a6a2a"]));for(let R=0;R<Math.max(2,Math.round(b/.35));R++){let C=v+.2+R*.35;if(C>y-.15)break;let D=e.ax+e.dx*C+e.nx*.23,F=e.az+e.dz*C+e.nz*.23;a.blob(D,m-.02,F,.18,.16,.14,5,3,.25,R+1),i.chance(.4)&&a.hex(i.pick(["#e8506a","#f0d040","#f4f0f0","#d070c0"])).blob(D+.05,m+.08,F,.06,.06,.06,4,2,.2,R),a.hex("#4a7a3a")}}}else u.kind==="office"&&s.louvres&&a.mat(S.METAL).hex("#c8ccd0").box(v-.15,_+.12,0,y+.15,_+.17,.55,Bn);M<s.old*.35&&gs(n.gm,Ve(i,"streak"),e.ax+e.dx*(v+b/2),m-.95,e.az+e.dz*(v+b/2),e.nx,e.nz,b*.9,1.7,.35+.4*s.old)},h),a.reset()}function hp(s,t,e,n){s.mat(S.WHITE).hex("#e4e2dc").rbox(t-.36,e,n+.02,t+.36,e+.55,n+.3,.04,1,.03),s.mat(S.GRATING).hex("#9a9a96").box(t-.3,e+.06,n+.3,t+.06,e+.48,n+.305,{sides:4,top:!1})}function rv(s,t,e){let{d:n,b:i}=s,r=n.mb,a=e.M,o=a.meta.curtain,l=a.g?a.gTop:t.y0,c=Math.min(t.y1-.2,180),h=Math.round(a.uu1*o.bays);if(h<1)return;let f=e.len/h,u=e.f.fh||3.6;r.at(e.ax,0,e.az,e.yaw).mat(S.METAL).hex(s.frameCol==="#5a5650"?"#7a8088":"#aab2ba");let d=i.type==="tower"?.22:.12;for(let p=1;p<h;p++){let g=p*f;r.box(g-.04,l,0,g+.04,c,d,Us)}for(let p=l+u;p<c-.5;p+=u)r.box(0,p-.06,0,e.len,p,.06,Bn);r.reset()}function av(s,t,e){let{d:n}=s,i=n.mb,r=e.M,a=r.g?r.gTop:t.y0,o=1/r.vs,l=r.meta.ribbons;i.at(e.ax,0,e.az,e.yaw).mat(S.CONCRETE).hex("#e8e6e0");for(let c=0;c*o<t.y1-a;c++)for(let h of l){let f=a+(c+h.v0)*o,u=a+(c+h.v1)*o;u>t.y1-.1||u>120||(i.box(0,f-.12,0,e.len,f-.02,.16,Bn),i.box(0,u+.08,0,e.len,u+.14,.45,Bn))}i.reset()}function ov(s,t,e){let{d:n,b:i,rng:r}=s,a=n.mb,o=t.rc||[0,0,0,0],l=t.seg||2,c=i.type==="office"||i.type==="dept"||i.type==="tower"||i.type==="hotel";e&&(c||i.type==="commercial"||i.type==="apartment"||i.type==="konbini")&&(a.reset().mat(c?S.STONE_PATH:S.CONCRETE).hex(c?"#6a6662":"#a8a49c"),op(a,t,o,l,0,c?.6:.35,c?.06:.04,!1)),!t.hasParapet&&i.type!=="apartment"&&i.type!=="warehouse"&&t.y1-t.y0>3&&(a.reset().mat(S.CONCRETE).hex(r.pick(["#d0ccc4","#bcb8b0","#e0dcd4"])),op(a,t,o,l,t.y1-.32,t.y1+.02,c?.14:.08,!0))}function op(s,t,e,n,i,r,a,o){let l=ci(t.x0,t.z0,t.x1,t.z1,e,n,a),c=ci(t.x0,t.z0,t.x1,t.z1,e,n,-.01);s.outlineWalls(l,i,r,2),s.outlineRing(l,c,r,2),o&&s.outlineRing(l,c,i,2,!0)}function lv(s,t,e){let{d:n,b:i,rng:r,small:a}=s,o=n.mb,l=t.y1;if(l<3)return;let c=s.pipeCol,h=e.front?r.chance(.35)?[e.len-.35]:[]:r.chance(.6)?[.3,e.len-.3]:[r.chance(.5)?.3:e.len-.3];for(let f of h){if(f<.2||f>e.len-.2)continue;o.at(e.ax,0,e.az,e.yaw).mat(S.PAINT).hex(c);let u=l-.15;o.box(f-.11,u-.28,.02,f+.11,u,.26,Bn),o.pipe(f,.35,.14,f,u-.28,.14,.05,5),o.pipe(f,.35,.14,f,.18,.3,.05,5);for(let d=1.6;d<Math.min(u-.6,14);d+=3)o.hex("#6a6a66").box(f-.07,d,.02,f+.07,d+.05,.2,Us).hex(c);o.reset(),kn(n.gm,Ve(r,"stain"),e.ax+e.dx*f+e.nx*.35,lp+.008,e.az+e.dz*f+e.nz*.35,.9,.9,r.next()*6,.35)}if(!(e.front&&!a)){if(a&&r.chance(e.front?.35:.7)){let f=Qt(r.range(.8,e.len-.8),.5,e.len-.5);o.at(e.ax,0,e.az,e.yaw),o.mat(S.METAL).hex("#b8bcbe").box(f-.16,1,.02,f+.16,1.38,.2,Bn),o.mat(S.PAINT).hex("#d8b02a"),o.pipe(f-.08,.02,.12,f-.08,1,.12,.022,5),o.pipe(f+.08,1.38,.12,f+.08,1.7,.12,.022,5),o.pipe(f+.08,1.7,.12,f+.6,1.7,.12,.022,5);let u=f+.65;u<e.len-.3&&(o.mat(S.WHITE).hex("#d8dad6").rbox(u-.13,1.5,.02,u+.13,1.85,.15,.04,1,.03),o.mat(S.PAINT).hex("#c8c8c0").pipe(u,1.85,.06,u,l-.3,.06,.018,4)),o.reset()}if(!e.front&&(a||i.type==="apartment")&&e.len>3&&r.chance(.6)){let f=Qt(e.len*r.range(.3,.7),.4,e.len-.4),u=e.f.fh||3;o.at(e.ax,0,e.az,e.yaw).mat(S.METAL).hex("#c8c8c4");for(let d=2;d<Math.min(l-.6,30);d+=u)o.box(f-.14,d,0,f+.14,d+.22,.16,Bn),gs(n.gm,Ve(r,"streak"),e.ax+e.dx*f,d-.45,e.az+e.dz*f,e.nx,e.nz,.35,.9,.5*s.old+.2);o.reset()}if(!e.front&&a&&e.len>3&&r.chance(.45)){let f=Qt(r.range(1,e.len-1),.5,e.len-.5);o.at(e.ax,0,e.az,e.yaw),o.mat(S.CONCRETE).hex("#a8a49c").box(f-.45,0,.05,f+.45,.1,.45,Us),hp(o,f,.1,.06),o.mat(S.PAINT).hex("#e0dccc").box(f+.4,.3,0,f+.5,1.6,.08,Us),o.reset()}if(!e.front&&r.chance(.4)&&e.len>2){let f=Qt(r.range(.4,e.len-.4),.3,e.len-.3);o.at(e.ax,0,e.az,e.yaw).mat(S.METAL).hex("#9a9c9a"),o.pipe(f,0,.04,f,Math.min(l-.4,9),.04,.016,4),o.box(f-.1,2.2,0,f+.1,2.45,.08,Bn),o.reset()}}}function cv(s,t,e,n){let{d:i,rng:r,old:a,b:o}=s,l=i.gm,c=t.y1,h=t.y0,f=(g,x,m,_,v,y)=>gs(l,Ve(r,v),e.ax+e.dx*g,x,e.az+e.dz*g,e.nx,e.nz,m,_,y);if(n){for(let g=0;g<e.len-.5;g+=4){let x=Math.min(4.2,e.len-g);f(g+x/2,.38,x,.75,"base",.35+.45*a)}if(s.mossy&&r.chance(.6)){let g=r.range(1.5,3.5);f(r.range(g/2,Math.max(g/2,e.len-g/2)),.3,g,.6,"moss",.7)}}let u=Math.floor(e.len/3*a*r.range(.4,1));for(let g=0;g<u;g++){let x=r.range(.8,2.4),m=Math.min(c-h,r.range(2.5,7));f(r.range(x/2,Math.max(x/2,e.len-x/2)),c-m/2-.05,x,m,"streak",.3+.4*a)}if(a>.4&&r.chance(a)){let g=r.range(1,2.5);f(r.range(g/2,Math.max(g/2,e.len-g/2)),r.range(h+1,Math.max(h+1.2,Math.min(c-1,12))),g,g,"stain",.3)}if(!n)return;let d=i.dm,p=o.lot.touch&&o.lot.touch[e.k];if(!e.front&&p&&a>.45&&e.len>2&&r.chance(.55)){let g=r.int(1,4),x=r.range(1,Math.max(1.01,e.len-1-g*.55));for(let m=0;m<g;m++){let _=x+m*r.range(.5,.62),v=Ve(r,"poster");d.hex(r.chance(.4)?"#d8d4cc":"#ffffff"),gs(d,v,e.ax+e.dx*_,r.range(1.35,1.6),e.az+e.dz*_,e.nx,e.nz,.52,.74,1,.014+m*.002)}}if((o.type==="warehouse"||o.dt==="neon"||o.dt==="entertainment"||o.dt==="harbor")&&!e.front&&e.len>4&&r.chance(.3)){let g=r.range(2.4,Math.min(5,e.len-1)),x=r.range(g/2+.3,e.len-g/2-.3);d.white(),gs(d,Ve(r,"graffiti"),e.ax+e.dx*x,r.range(1,1.4),e.az+e.dz*x,e.nx,e.nz,g,g*.375,1,.016)}if(a>.55&&r.chance(.35)&&e.len>1.5){d.white();let g=r.range(.5,1.2),x=r.range(g,Math.max(g,e.len-g));gs(d,Ve(r,r.chance(.25)?"brick":r.chance(.5)?"cpatch":"peel"),e.ax+e.dx*x,r.range(.6,2.6),e.az+e.dz*x,e.nx,e.nz,g,g*.8,1,.013)}if((o.type==="apartment"||o.type==="apaato")&&e.front&&r.chance(.6)){d.white();let g=r.range(.6,Math.max(.7,e.len-.6));gs(d,Ve(r,"notice"),e.ax+e.dx*g,1.5,e.az+e.dz*g,e.nx,e.nz,.36,.5,1,.015)}}function hv(s,t,e){if(s.type!=="urban"&&s.type!=="pocketpark")return;let n=new $t(s.seed^967),i=On[s.dtype]||On.residential,r=s.sw,a=s.dtype==="neon"||s.dtype==="entertainment"||s.dtype==="mixed",o=[{k:"n",a0:s.x0,a1:s.x1,edge:s.z0,inward:1,ax:"x"},{k:"s",a0:s.x0,a1:s.x1,edge:s.z1,inward:-1,ax:"x"},{k:"w",a0:s.z0,a1:s.z1,edge:s.x0,inward:1,ax:"z"},{k:"e",a0:s.z0,a1:s.z1,edge:s.x1,inward:-1,ax:"z"}];for(let l of o){let c=r[l.k];if(!(c>.5))continue;let h=(g,x)=>l.ax==="x"?[g,l.edge+l.inward*x]:[l.edge+l.inward*x,g],f=l.ax==="x"?0:Math.PI/2,u=l.a1-l.a0,d=lp+.006;for(let g=l.a0+n.range(4,10);g<l.a1-4;g+=n.range(10,22)){let[x,m]=h(g,n.range(.6,c-.4));t.dm.white(),kn(t.dm,Ve(n,"hatch"),x,d,m,.42,.42,f,1,Ne)}let p=Math.floor(u/(a?6:14));for(let g=0;g<p;g++){let[x,m]=h(l.a0+n.range(1,u-1),n.range(.3,c-.3)),_=n.chance(.5)?"gum":n.chance(.7)?"stain":"oil";kn(t.gm,Ve(n,_),x,d+.001,m,n.range(1,2.4),n.range(1,2.4),n.next()*6,_==="gum"?.5:.25)}if(a||n.chance(.3)){let g=a?Math.floor(u/9):1;for(let x=0;x<g;x++){let[m,_]=h(l.a0+n.range(1,u-1),n.range(.2,c-.2));t.dm.white(),kn(t.dm,Ve(n,"litter"),m,d+.002,_,.32,.32,n.next()*6,1,Ne)}}if(i.trees>.1&&c>=3){let g=hn(e,(s.x0+s.x1)/2,(s.z0+s.z1)/2)<ne.half+90;for(let x=l.a0+10;x<l.a1-6;x+=n.range(5,9)){let[m,_]=h(x,n.range(.6,Math.min(2.4,c-.3)));t.dm.white();let v=g&&n.chance(.6)?"petals":"leaves";kn(t.dm,Ve(n,v),m,d+.003,_,n.range(1.2,2.2),n.range(1.2,2.2),n.next()*6,1,Ne)}}if(n.chance(.5)){let[g,x]=h(l.a0+n.range(2,u-2),n.range(.5,c-.5));kn(t.gm,Ve(n,"crack"),g,d+.001,x,1.6,1.6,n.next()*6,.45)}if(n.chance(.08)){let[g,x]=h(l.a0+n.range(2,u-2),.45);t.dm.white(),kn(t.dm,Ve(n,"chalk"),g,d+.002,x,.8,.4,f+(n.chance(.5)?0:Math.PI),1,Ne)}}}function fv(s,t,e,n){let i=s.road;if(s.s0===void 0||s.s1-s.s0<4)return;let r=new $t(i.id*7919^Math.round(s.s0*13)),a=t.mb,o=(g,x)=>i.axis==="x"?[g,i.c+x]:[i.c+x,g],l=i.axis==="x"?0:Math.PI/2,c=s.s1-s.s0,h=(g,x)=>g>=n.x0&&g<n.x1&&x>=n.z0&&x<n.z1,f=(g,x)=>hn(e,g,x)<ne.half+1,u=.016;if(i.kind==="street"||i.kind==="arterial")for(let g of[-1,1]){let x=g*(i.w/2),m=g*(i.w/2-.32);a.reset().mat(S.CONCRETE,0,Ne).hex("#c4c0b8"),i.axis==="x"?a.flat(s.s0,Math.min(i.c+x,i.c+m),s.s1,Math.max(i.c+x,i.c+m),.006,2):a.flat(Math.min(i.c+x,i.c+m),s.s0,Math.max(i.c+x,i.c+m),s.s1,.006,2);for(let _=s.s0+r.range(3,8);_<s.s1-2;_+=r.range(9,14)){let[v,y]=o(_,g*(i.w/2-.17));!h(v,y)||f(v,y)||(t.dm.white(),kn(t.dm,Ve(r,"drain"),v,.012,y,.8,.28,l,1,Ne))}}if(i.kind==="alley")return;let d=i.kind==="lane"?22:28;for(let g=s.s0+r.range(4,d*.6);g<s.s1-4;g+=r.range(d*.7,d*1.3)){let x=i.kind==="arterial"?r.pick([-6.3,-2.8,2.8,6.3])*Math.min(1,i.w/20):r.range(-.8,.8),[m,_]=o(g,x);if(!h(m,_)||f(m,_))continue;let v=i.kind!=="lane"||r.chance(.4);t.dm.white(),kn(t.dm,Ve(r,"manhole"),m,u,_,v?1.1:.8,v?1.1:.8,r.next()*6,1,Ne)}let p=Math.max(1,Math.floor(c/18));for(let g=0;g<p;g++){let x=s.s0+r.range(2,c-2),[m,_]=o(x,r.range(-i.w/2+1,i.w/2-1));if(!h(m,_)||f(m,_))continue;let v=r.pick(["apatch","apatch","crack","oil","oil","puddle"]),y=v==="apatch"?r.range(1.5,4):r.range(1.2,2.6);kn(t.gm,Ve(r,v),m,.004+g*2e-4,_,y,v==="apatch"?y*r.range(.5,1):y,v==="apatch"?l:r.next()*6,v==="apatch"?.8:.45)}}function uv(s,t,e){if(s.wx<=0||s.wz<=0)return;let n=new $t(s.id*131+7);if(!(hn(e,s.x,s.z)<ne.half+2)){if(s.signal||s.roads.some(i=>i.kind!=="alley"&&i.kind!=="lane")){for(let i=0;i<2;i++)kn(t.gm,Ve(n,"tire"),s.x+n.range(-s.wx/4,s.wx/4),.005,s.z+n.range(-s.wz/4,s.wz/4),Math.min(s.wx,9),2.2,n.next()*6,.4);kn(t.gm,Ve(n,"oil"),s.x+n.range(-2,2),.0055,s.z+n.range(-2,2),2.5,2.5,n.next()*6,.3)}n.chance(.4)&&(t.dm.white(),kn(t.dm,Ve(n,"manhole"),s.x+n.range(-1.5,1.5),.016,s.z+n.range(-1.5,1.5),1.1,1.1,n.next()*6,1,Ne))}}var At=.14,Ga=1,Lc=class{constructor(t,e,n,i,r){this.city=t,this.scene=e,this.collision=n,this.mat=Na(!1),this.matD=Na(!0),this.matD2=Na(!0,{doubleSide:!0}),this.signMat=Tf(i,!1),this.signMatD=Tf(i,!0),this.glowMat=Ef(!0),this.glowMatS=Ef(!1),this.matC=Na(!0,{close:!0}),this.grimeMat=r?rd(r):null,this.decalMat=r?ad(r):null,this.close=new Map,this.closeRadius=120,this.near=new Map,this.queue=[],this.lights=[],this.signals=[],this.crossings=[],this.nearRadius=230,this.group=new $e,e.add(this.group),this.inRiverBand=(a,o,l,c)=>c>560&&o<1040&&l>-1220}async buildStatic(t){let e=this.city,n=e.chunkGrid,i=4,r=Math.ceil(n.nx/i),a=Math.ceil(n.nz/i),o=0,l=r*a;for(let c of e.buildings)for(let h of c.cols)this.collision.addStatic(h);for(let c of e.blocks)this.collision.addStatic({t:0,x0:c.x0,y0:-5,z0:c.z0,x1:c.x1,y1:At,z1:c.z1,m:9});for(let c=0;c<a;c++)for(let h=0;h<r;h++){let f=new Jn(65536),u=new Jn(8192);for(let d=c*i;d<Math.min(n.nz,(c+1)*i);d++)for(let p=h*i;p<Math.min(n.nx,(h+1)*i);p++){let g=e.chunks[d*n.nx+p];this.chunkStatic(g,f,u)}this.addMesh(f,this.mat,!0,!0,this.group),this.addMesh(u,this.signMat,!1,!1,this.group,!0),o++,t&&t(o/l),o%3===0&&await new Promise(d=>setTimeout(d,0))}{let c=new Jn(65536),h=new Jn(4096),f=new Da,u=new za(c,h,f,new $t(99));for(let d of e.specials)np(d,u,e);if(rp(e,u),this.riverStatic(c),this.outerCity(c),this.addMesh(c,this.mat,!0,!0,this.group),this.addMesh(h,this.signMat,!1,!1,this.group,!0),!f.empty){let d=new ye(f.toGeometry(),this.glowMatS);d.frustumCulled=!1,d.renderOrder=2,this.group.add(d)}for(let d of u.cols)this.collision.addStatic(d);this.staticLights=u.lights}}addMesh(t,e,n,i,r,a=!1){if(t.empty)return null;let o=new ye(t.toGeometry(),e);return o.castShadow=n,o.receiveShadow=i,o.matrixAutoUpdate=!1,o.updateMatrix(),a&&o.layers.enable(Ga),r.add(o),o}chunkStatic(t,e,n){let i=this.city,r=this.inRiverBand(t.x0,t.z0,t.x1,t.z1)?ld:0;for(let a of t.edges)this.roadEdge(e,n,a,r);for(let a of t.nodes)this.roadNode(e,n,a,r);for(let a of t.bridges)this.bridgeStatic(e,a);for(let a of t.blocks)this.blockGround(e,a,r);for(let a of t.lots)a.b&&(qd(a.b,e),Kd(a.b,n,e))}roadEdge(t,e,n,i){let r=n.road,a=n.a,o=n.b,l=r.kind==="alley",c=l?r.c%7>3?S.STONE_PATH:S.ASPHALT_LIGHT:S.ASPHALT,h=Ne|i;t.reset().white().mat(c,0,h);let f,u;if(r.axis==="x"){if(f=Math.min(a.x,o.x)+(Math.min(a.x,o.x)===a.x?a.wx:o.wx)/2,u=Math.max(a.x,o.x)-(Math.max(a.x,o.x)===a.x?a.wx:o.wx)/2,u<=f)return;t.flat(f,r.c-r.w/2,u,r.c+r.w/2,0,8)}else{if(f=Math.min(a.z,o.z)+(Math.min(a.z,o.z)===a.z?a.wz:o.wz)/2,u=Math.max(a.z,o.z)-(Math.max(a.z,o.z)===a.z?a.wz:o.wz)/2,u<=f)return;t.flat(r.c-r.w/2,f,r.c+r.w/2,u,0,8)}n.s0=f,n.s1=u;let d=.012,p=(x,m,_,v,y)=>{t.hex(y),r.axis==="x"?t.flat(x,r.c+_,m,r.c+v,d,4):t.flat(r.c+_,x,r.c+v,m,d,4)},g=(x,m,_,v=5,y=5)=>{for(let b=f+2;b<u-2;b+=v+y)p(b,Math.min(b+v,u-2),x-m/2,x+m/2,_)};if(t.mat(S.WHITE,0,h),r.kind==="arterial"){t.mat(S.CONCRETE,0,h).hex("#b8b4ac");let x=f+6.5,m=u-6.5;m>x&&r.w>=20&&(r.axis==="x"?t.box(x,0,r.c-1,m,.2,r.c+1,{topLayer:S.GRASS}):t.box(r.c-1,0,x,r.c+1,.2,m,{topLayer:S.GRASS}),r.axis==="x"?this.collision.addStatic({t:0,x0:x,y0:0,z0:r.c-1,x1:m,y1:.2,z1:r.c+1,m:0}):this.collision.addStatic({t:0,x0:r.c-1,y0:0,z0:x,x1:r.c+1,y1:.2,z1:m,m:0})),t.mat(S.WHITE,0,h);let _=r.w/2;r.w>=20?(g(4.6,.15,"#e8e8e4"),g(-4.6,.15,"#e8e8e4"),g(8.1,.15,"#e8e8e4"),g(-8.1,.15,"#e8e8e4")):g(0,.15,"#e8e8e4"),p(f+1,u-1,_-.5,_-.35,"#e8e8e4"),p(f+1,u-1,-_+.35,-_+.5,"#e8e8e4")}else r.kind==="street"?(bn(r.id,3)<.3?p(f+1,u-1,-.08,.08,"#e8c23a"):g(0,.15,"#e8e8e4"),p(f+1,u-1,r.w/2-.45,r.w/2-.3,"#e8e8e4"),p(f+1,u-1,-r.w/2+.3,-r.w/2+.45,"#e8e8e4")):r.kind==="lane"&&(bn(r.id,9)<.25&&(p(f+1,u-1,r.w/2-1,r.w/2-.15,"#4a8a4a"),p(f+1,u-1,-r.w/2+.15,-r.w/2+1,"#4a8a4a")),p(f+1,u-1,r.w/2-1.05,r.w/2-.92,"#e8e8e4"),p(f+1,u-1,-r.w/2+.92,-r.w/2+1.05,"#e8e8e4"));for(let[x,m,_]of[[r.axis==="x"?a.x<o.x?a:o:a.z<o.z?a:o,1,f],[r.axis==="x"?a.x<o.x?o:a:a.z<o.z?o:a,-1,u]]){if(l)continue;if(x.signal||x.major&&r.kind!=="lane"){let y=_+m*1,b=_+m*5;t.mat(S.WHITE,0,h);for(let C=-r.w/2+.5;C<r.w/2-.4;C+=.9)p(Math.min(y,b),Math.max(y,b),C,C+.45,"#ececea");let w=_+m*6.5,M=r.axis==="x"?m===1?-1:1:m===1?1:-1,T=r.axis==="x"?(m===1?1:-1)*-1:(m===1?-1:1)*-1,P=T>0?.2:-r.w/2+.5,R=T>0?r.w/2-.5:-.2;p(Math.min(w,w+m*.45),Math.max(w,w+m*.45),P,R,"#ececea"),this.crossings.push({n:x,road:r,s:(y+b)/2,axis:r.axis})}else if(r.kind==="lane"&&x.roads.some(y=>y!==r&&(y.kind==="street"||y.kind==="arterial"||y.axis!==r.axis))){let y=_+m*1.5;t.mat(S.WHITE,0,h),p(Math.min(y,y+m*.4),Math.max(y,y+m*.4),-r.w/2+.3,r.w/2-.3,"#ececea");let b=li.roadtext_\u6B62\u307E\u308C;if(b&&bn(x.id,r.id)<.8){e.reset().white().mat(0,0,Ne);let w=_+m*4.2,M=3.2,T=Math.min(1.4,r.w*.3);if(r.axis==="x"){let P=w-M/2,R=w+M/2;m===1?e.quad(R,d+.002,r.c-T/2,R,d+.002,r.c+T/2,P,d+.002,r.c+T/2,P,d+.002,r.c-T/2,b.u0,b.v0,b.u1,b.v1):e.quad(P,d+.002,r.c+T/2,P,d+.002,r.c-T/2,R,d+.002,r.c-T/2,R,d+.002,r.c+T/2,b.u0,b.v0,b.u1,b.v1)}else{let P=w-M/2,R=w+M/2;m===1?e.quad(r.c-T/2,d+.002,P,r.c+T/2,d+.002,P,r.c+T/2,d+.002,R,r.c-T/2,d+.002,R,b.u0,b.v0,b.u1,b.v1):e.quad(r.c+T/2,d+.002,R,r.c-T/2,d+.002,R,r.c-T/2,d+.002,P,r.c+T/2,d+.002,P,b.u0,b.v0,b.u1,b.v1)}}}}}roadNode(t,e,n,i){if(n.wx<=0||n.wz<=0)return;let r=Ne|i;if(t.reset().white().mat(n.roads.every(a=>a.kind==="alley")?S.ASPHALT_LIGHT:S.ASPHALT,0,r),t.flat(n.x-n.wx/2,n.z-n.wz/2,n.x+n.wx/2,n.z+n.wz/2,0,8),n.scramble){t.mat(S.WHITE,0,r).hex("#ececea");let a=n.wx/2-1.5,o=n.wz/2-1.5;for(let l of[1,-1]){let c=Math.hypot(a*2,o*2),h=Math.atan2(o*2*l,a*2),f=Math.cos(h),u=Math.sin(h);for(let d=-2;d<=2;d+=.9){let p=-u*d,g=f*d,x=n.x-f*c/2+p,m=n.z-u*c/2+g,_=n.x+f*c/2+p,v=n.z+u*c/2+g,y=-u*.22,b=f*.22;t.quad(x-y,.013,m-b,_-y,.013,v-b,_+y,.013,v+b,x+y,.013,m+b)}}}}bridgeStatic(t,e){let n=e.road;t.reset().white().mat(S.ASPHALT,0,Ne),e.axis==="x"?(t.flat(e.a0,n.z0,e.a1,n.z1,.004,8),t.mat(S.CONCRETE).hex("#a8a49c").box(e.a0,-1.4,n.z0-.6,e.a1,-.01,n.z1+.6,{top:!1,bottom:!0}),t.box(e.a0,0,n.z0-.6,e.a1,.9,n.z0),t.box(e.a0,0,n.z1,e.a1,.9,n.z1+.6),this.collision.addStatic({t:0,x0:e.a0,y0:0,z0:n.z0-.6,x1:e.a1,y1:.9,z1:n.z0,m:0}),this.collision.addStatic({t:0,x0:e.a0,y0:0,z0:n.z1,x1:e.a1,y1:.9,z1:n.z1+.6,m:0})):(t.flat(n.x0,e.a0,n.x1,e.a1,.004,8),t.mat(S.CONCRETE).hex("#a8a49c").box(n.x0-.6,-1.4,e.a0,n.x1+.6,-.01,e.a1,{top:!1,bottom:!0}),t.box(n.x0-.6,0,e.a0,n.x0,.9,e.a1),t.box(n.x1,0,e.a0,n.x1+.6,.9,e.a1),this.collision.addStatic({t:0,x0:n.x0-.6,y0:0,z0:e.a0,x1:n.x0,y1:.9,z1:e.a1,m:0}),this.collision.addStatic({t:0,x0:n.x1,y0:0,z0:e.a0,x1:n.x1+.6,y1:.9,z1:e.a1,m:0}))}blockGround(t,e,n){let i=Ne|n,{x0:r,z0:a,x1:o,z1:l}=e,c=e.sw;t.reset().white();let h=e.dtype,f=this.city.stations.some(D=>Math.hypot(D.x-(r+o)/2,D.z-(a+l)/2)<160),u=S.CONCRETE_DARK;e.type==="park"?u=e.special==="asakusa"?S.STONE_PATH:S.GRASS:e.type==="temple"?u=S.GRAVEL:e.type==="pocketpark"?u=S.DIRT:f||h==="towers"||h==="upscale"||h==="office"?u=S.PLAZA:(h==="residential"||h==="oldtown")&&(u=S.GRAVEL);let d=h==="upscale"||f?S.SIDEWALK_RED:S.SIDEWALK,p=(D,F)=>D>.5&&F>.5?Qt(Math.min(D,F)*.85,1,3.2):0,g=[p(c.n,c.w),p(c.w,c.s),p(c.s,c.e),p(c.e,c.n)];e.rc=g;let x=5,m=Xi(r,a,o,l,g,x),_=ci(r,a,o,l,g,x,-.05),v=ci(r,a,o,l,g,x,-.2),y=r+Math.max(c.w,.2),b=a+Math.max(c.n,.2),w=o-Math.max(c.e,.2),M=l-Math.max(c.s,.2),T=[[y,b],[y,M],[w,M],[w,b]],P=[];for(let D=0;D<4;D++){let F=g[D]>.01?x+1:1;for(let I=0;I<F;I++)P.push({x:T[D][0],z:T[D][1]})}t.mat(d,0,i).white().outlineRing(v,P,At,3),t.mat(S.CONCRETE,0,i).hex("#c4c0b8").outlineRing(_,v,At,2),t.hex("#b8b4ac").outlineSlope(m,_,At-.04,At),t.mat(S.CONCRETE,0,n).hex("#a8a49c").outlineWalls(m,0,At-.04,2),t.mat(u,0,u===S.GRASS||u===S.DIRT?n:i).white(),t.flat(y,b,w,M,At,4),t.mat(S.ASPHALT,0,i).white();let R=[[r,a],[r,l],[o,l],[o,a]],C=0;for(let D=0;D<4;D++){if(!(g[D]>.01)){C++;continue}let F=m.slice(C,C+x+1);C+=x+1;let[I,H]=R[D];t.grow(F.length+1,F.length*3);let G=t.vert(I,.002,H,0,1,0,I/8,-H/8);for(let B of F)t.vert(B.x,.002,B.z,0,1,0,B.x/8,-B.z/8);for(let B=0;B<F.length-1;B++){let V=F[B].x-I,X=F[B].z-H,$=F[B+1].x-I,et=F[B+1].z-H;X*$-V*et>0?t.tri(G,G+1+B,G+2+B):t.tri(G,G+2+B,G+1+B)}}t.white()}riverStatic(t){let n=this.city.river.pts,i=ne.half,r=(a,o)=>{let l=n[Math.max(0,a-1)],c=n[Math.min(n.length-1,a+1)],h=c[0]-l[0],f=c[1]-l[1],u=Math.hypot(h,f)||1;return[n[a][0]-f/u*o,n[a][1]+h/u*o]};t.reset().white();for(let a=0;a<n.length-1;a++){let o=r(a,i),l=r(a+1,i),c=r(a,-i),h=r(a+1,-i);t.mat(S.CONCRETE_DARK).hex("#a29e96"),t.quad(l[0],At,l[1],o[0],At,o[1],o[0],ne.bed,o[1],l[0],ne.bed,l[1],0,1,1,0),t.quad(c[0],At,c[1],h[0],At,h[1],h[0],ne.bed,h[1],c[0],ne.bed,c[1],0,1,1,0),t.mat(S.DIRT).hex("#5a5048"),t.quad(c[0],ne.bed,c[1],h[0],ne.bed,h[1],l[0],ne.bed,l[1],o[0],ne.bed,o[1],0,0,1,1);let f=r(a,i+.5),u=r(a+1,i+.5),d=r(a,-i-.5),p=r(a+1,-i-.5);t.mat(S.CONCRETE).hex("#c8c4bc"),t.quad(o[0],At+.01,o[1],l[0],At+.01,l[1],u[0],At+.01,u[1],f[0],At+.01,f[1],0,0,1,1),t.quad(d[0],At+.01,d[1],p[0],At+.01,p[1],h[0],At+.01,h[1],c[0],At+.01,c[1],0,0,1,1)}t.mat(S.CONCRETE_DARK).hex("#9a968e").wall(ae.coastX,1210,ae.coastX,-1210,-4,At,0,-1,600,1),t.mat(S.CONCRETE).hex("#c0bcb4").flat(ae.coastX-.6,-1210,ae.coastX,1210,At+.02,4)}outerCity(t){let e=new $t(31337);t.reset();let n=[S.F_TILE_WHITE,S.F_TILE_BEIGE,S.F_TILE_GREY,S.F_OFFICE_PUNCH,S.F_APT_BALCONY,S.F_GLASS_BLUE,S.F_TILE_BROWN,S.F_OFFICE_RIBBON,S.F_APT_PLAIN],i=(a,o,l,c)=>{t.white().mat(S.ASPHALT,0,Ne).flat(a,o,l,c,-.01,8)},r=(a,o,l,c)=>{i(a,o,l,c);let h=46;for(let f=a;f<l-h/2;f+=h)for(let u=o;u<c-h/2;u+=h){let d=Math.max(Math.max(-1200-f,f-1e3,0),Math.max(-1200-u,u-1200,0)),p=e.int(2,4);for(let g=0;g<p;g++){let x=e.range(12,22),m=e.range(12,22),_=f+4+e.range(0,h-x-8),v=u+4+e.range(0,h-m-8),y=e.chance(.08)?e.range(60,160):e.range(8,40)*(1+Math.max(0,1-d/2500)),b=e.pick(n);t.hex(e.pick(["#ffffff","#f0ece4","#e4e8ec","#f4ece0"])),t.mat(b,0,0,e.range(.3,1));let w=Math.max(1,Math.round(x/3.4)),M=y/3.4;t.wall(_+x,v,_,v,0,y,0,0,w/4,M/4),t.wall(_+x,v+m,_+x,v,0,y,0,0,w/4,M/4),t.wall(_,v+m,_+x,v+m,0,y,0,0,w/4,M/4),t.wall(_,v,_,v+m,0,y,0,0,w/4,M/4),t.mat(S.ROOF_CONCRETE).white().flat(_,v,_+x,v+m,y,6),y>70&&(this.outerAviation=this.outerAviation||[],this.outerAviation.push([_+x/2,y+2,v+m/2]))}}};r(-3e3,-3e3,-1215,3e3),r(-1215,-3e3,1e3,-1215),r(-1215,1215,1e3,3e3),r(2600,-2400,3400,2400)}update(t,e,n=6){let i=this.city,r=i.chunkGrid,a=this.nearRadius,o=new Set,l=Qt(Math.floor((t-a-r.x0)/r.C),0,r.nx-1),c=Qt(Math.floor((t+a-r.x0)/r.C),0,r.nx-1),h=Qt(Math.floor((e-a-r.z0)/r.C),0,r.nz-1),f=Qt(Math.floor((e+a-r.z0)/r.C),0,r.nz-1),u=[];for(let x=h;x<=f;x++)for(let m=l;m<=c;m++){let _=i.chunks[x*r.nx+m],v=Math.max(_.x0,Math.min(t,_.x1)),y=Math.max(_.z0,Math.min(e,_.z1)),b=Math.hypot(v-t,y-e);b<a&&(o.add(_.id),this.near.has(_.id)||u.push([b,_]))}for(let[x,m]of this.near){if(o.has(x))continue;let _=i.chunks[x],v=Math.max(_.x0,Math.min(t,_.x1)),y=Math.max(_.z0,Math.min(e,_.z1));Math.hypot(v-t,y-e)>a+40&&this.unload(x,m)}u.sort((x,m)=>x[0]-m[0]);let d=performance.now(),p=0;for(let[,x]of u){if(p>0&&performance.now()-d>n)break;this.load(x),p++}let g=u.length-p;return g===0&&this.grimeMat&&(g+=this.updateClose(t,e,Math.max(0,n-(performance.now()-d)),p===0)),g}updateClose(t,e,n,i){let r=this.city,a=r.chunkGrid,o=this.closeRadius,l=Qt(Math.floor((t-o-a.x0)/a.C),0,a.nx-1),c=Qt(Math.floor((t+o-a.x0)/a.C),0,a.nx-1),h=Qt(Math.floor((e-o-a.z0)/a.C),0,a.nz-1),f=Qt(Math.floor((e+o-a.z0)/a.C),0,a.nz-1),u=x=>Math.hypot(Math.max(x.x0,Math.min(t,x.x1))-t,Math.max(x.z0,Math.min(e,x.z1))-e);for(let[x,m]of this.close)u(r.chunks[x])>o+30&&this.unloadClose(x,m);let d=[];for(let x=h;x<=f;x++)for(let m=l;m<=c;m++){let _=r.chunks[x*a.nx+m];if(this.close.has(_.id))continue;let v=u(_);v<o&&d.push([v,_])}if(!d.length)return 0;d.sort((x,m)=>x[0]-m[0]);let p=performance.now(),g=0;for(let[,x]of d){if((g>0||!i)&&performance.now()-p>n)break;this.loadClose(x),g++}return d.length-g}loadClose(t){let e={mb:new Jn(16384),gm:new Jn(4096),dm:new Jn(2048)};cp(t,e,this.city);let n=new $e,i=[],r=this.addMesh(e.mb,this.matC,!0,!1,n);r&&i.push(r);let a=this.addMesh(e.gm,this.grimeMat,!1,!1,n);a&&(a.renderOrder=1,i.push(a));let o=this.addMesh(e.dm,this.decalMat,!1,!0,n);o&&i.push(o),this.group.add(n),this.close.set(t.id,{group:n,meshes:i})}unloadClose(t,e){this.group.remove(e.group);for(let n of e.meshes)n.geometry.dispose();this.close.delete(t)}loadAround(t,e){for(;this.update(t,e,1e9)>0;);}load(t){let e=new Jn(16384),n=new Jn(2048),i=new Da,r=new $t(t.id*7919+13),a=new za(e,n,i,r);a.signals=[],a.chunk=t;let o=this.city;for(let p of t.lots)p.b&&Zd(p.b,a);a.rng=r;for(let p of t.blocks)this.blockDetail(p,a);for(let p of t.nodes)this.nodeDetail(p,a);for(let p of t.bridges)this.bridgeDetail(p,a);this.inRiverBand(t.x0,t.z0,t.x1,t.z1)&&this.riverDetail(t,a);for(let p of o.specials);let l=new $e,c=[],h=this.addMesh(e,this.matD,!0,!0,l);h&&c.push(h);let f=this.addMesh(n,this.signMatD,!1,!1,l,!0);if(f&&c.push(f),!i.empty){let p=new ye(i.toGeometry(),this.glowMat);p.renderOrder=2,p.layers.enable(Ga),l.add(p),c.push(p)}this.group.add(l);let u=this.collision.addChunk(t.id,a.cols),d={group:l,meshes:c,lights:a.lights,signals:a.signals,handle:u};this.near.set(t.id,d),this.dirtyLights=!0}unload(t,e){this.group.remove(e.group);for(let n of e.meshes)n.geometry.dispose();this.collision.removeChunk(t),this.near.delete(t),this.dirtyLights=!0}activeLights(){if(this.dirtyLights){this.lights=[],this.signals=[];for(let t of this.near.values()){for(let e of t.lights)this.lights.push(e);for(let e of t.signals)this.signals.push(e)}if(this.staticLights)for(let t of this.staticLights)this.lights.push(t);this.dirtyLights=!1,this.lightsVersion=(this.lightsVersion||0)+1}return this.lights}blockDetail(t,e){let n=this.city,i=new $t(t.seed);e.rng=i;let r=On[t.dtype]||On.residential;if(t.type==="pocketpark")return this.pocketPark(t,e,i);if(t.type!=="urban")return;let a=[{k:"n",ax:"x",a0:t.x0,a1:t.x1,edge:t.z0,inward:1},{k:"s",ax:"x",a0:t.x0,a1:t.x1,edge:t.z1,inward:-1},{k:"w",ax:"z",a0:t.z0,a1:t.z1,edge:t.x0,inward:1},{k:"e",ax:"z",a0:t.z0,a1:t.z1,edge:t.x1,inward:-1}],o=r.lamps,l=[],c=(f,u,d=.6)=>l.push(f,u,d),h=(f,u,d=.6)=>{for(let p=0;p<l.length;p+=3)if(Math.hypot(l[p]-f,l[p+1]-u)<d+l[p+2])return!1;return!0};for(let f of a){let u=t.edges[f.k],d=t.sw[f.k],p=f.a1-f.a0,g=(_,v)=>f.ax==="x"?[_,f.edge+f.inward*v]:[f.edge+f.inward*v,_],x=f.k==="n"?Math.PI:f.k==="s"?0:f.k==="w"?-Math.PI/2:Math.PI/2,m=()=>i.range(.02,.35);if(u.kind==="arterial"||u.kind==="street"&&d>0){let _=u.kind==="arterial"?26:24,v=.7;for(let y=f.a0+8+i.range(0,6);y<f.a1-6;y+=_){let[b,w]=g(y,v);hn(n,b,w)<ne.half+2||(Ln(e,b,w,x,o==="pole"||o==="lantern"?"modern":o,m()),c(b,w,.5),e.box(b-.15,0,w-.15,b+.15,6,w+.15))}if(r.trees>.1&&d>=3){let y=t.dtype==="upscale"?"zelkova":i.chance(.25)?"ginkgo":i.chance(.3)?"cherry":"zelkova";for(let b=f.a0+14;b<f.a1-8;b+=i.range(9,13)){if(!i.chance(r.trees))continue;let[w,M]=g(b,Math.min(1.4,d*.35));hn(n,w,M)<ne.half+2||(e.mb.reset().mat(S.CONCRETE).hex("#8a8680").box(w-.7,At,M-.7,w+.7,At+.12,M+.7),cn(e,w,M,y,i.range(.85,1.1),At),c(w,M,.9))}}if(u.kind==="arterial"&&d>=4){for(let y=f.a0+12;y<f.a1-12;y+=40){let b=Math.min(y+i.range(14,26),f.a1-12);if(i.chance(.5))continue;let[w,M]=g(y,.25),[T,P]=g(b,.25);hn(n,(w+T)/2,(M+P)/2)<ne.half+4||(ud(e.mb,w,M,T,P),e.seg(w,M,T,P,0,.9,.08))}if(i.chance(.25)){let[y,b]=g(f.a0+p*i.range(.3,.7),d*.55);md(e,y,b,x+Math.PI)}if(i.chance(.15)){let[y,b]=g(f.a0+p*i.range(.2,.8),d-.8);dd(e,y,b,x)}if(i.chance(.2)){let[y,b]=g(f.a0+p*i.range(.2,.8),d-.6);pd(e.mb,y,b,x)}}for(let y of[f.a0+3,f.a1-3])if(!i.chance(.5))for(let b=0;b<3;b++){let[w,M]=g(y+(y<f.a0+5?b:-b)*1.2,.35);uc(e.mb,w,M),c(w,M,.3)}if((t.dtype==="neon"||t.dtype==="mixed")&&d>=3&&i.chance(.4)){let y=f.a0+p*i.range(.2,.6);for(let b=0;b<i.int(3,9);b++){let[w,M]=g(y+b*.65,d-.9);Yi(e.mb,w,M,x+Math.PI/2+i.range(-.15,.15),i.pick(["#c0c4c8","#2a2a2a","#c83030","#3050a0","#e8e8e0","#e8c020"])),c(w,M,.5)}}}else if(u.kind==="lane"||u.kind==="street"&&d===0){let _=bn(Math.round(f.edge),77)<.5;if((f.k==="n"||f.k==="w")===_){let v=[];for(let y=f.a0+4+i.range(0,4);y<f.a1-3;y+=i.range(22,30)){let[b,w]=g(y,.35);if(hn(n,b,w)<ne.half+1.5)continue;let M=f.ax==="x"?0:Math.PI/2;v.push(cd(e,b,w,M,i.chance(.3))),c(b,w,.5),e.box(b-.2,0,w-.2,b+.2,9,w+.2),t.dtype==="oldtown"&&i.chance(.5)?Un(e,b+(f.ax==="z"?f.inward*.3:0),3.2,w+(f.ax==="x"?f.inward*.3:0),m(),.9):Ln(e,b,w,x,"pole",m())}for(let y=0;y<v.length-1;y++)for(let b=0;b<4;b++)Sr(e.mb,v[y][b],v[y+1][b],.45+b*.05)}if(t.dtype==="oldtown"&&o==="lantern"&&i.chance(.6))for(let v=f.a0+10;v<f.a1-6;v+=18){let[y,b]=g(v,.4);Ln(e,y,b,x,"lantern",m())}}else if(u.kind==="alley"&&(t.dtype==="entertainment"||t.dtype==="neon"||t.dtype==="oldtown")&&(f.k==="n"||f.k==="w")){for(let w=f.a0+3;w<f.a1-2;w+=2.2){let[M,T]=g(w,-u.w/2);Un(e,M,3.4+Math.sin(w*.7)*.15,T,m()*.6,.75)}let[_,v]=g(f.a0+2,-u.w/2),[y,b]=g(f.a1-2,-u.w/2);Sr(e.mb,{x:_,y:4.1,z:v},{x:y,y:4.1,z:b},.3,.02)}if(i.chance(t.dtype==="residential"?.45:.3)&&p>14){let _=f.a0+i.range(5,p-5),v=d+.85,[y,b]=g(_,v);if(hn(n,y,b)>ne.half+3&&!this.blockedByBuilding(y,b,t)&&(ds(e,y,b,x,i.int(1,3)),c(y,b,1.6),i.chance(.6))){let[w,M]=g(_+(i.chance(.5)?2:-2),v-.3);dc(e.mb,w,M,x)}}this.streetFurniture(t,f,u,d,p,g,x,e,c,h)}}streetFurniture(t,e,n,i,r,a,o,l,c,h){let f=this.city,u=new $t(t.seed^e.k.charCodeAt(0)*977+31),d=(w,M,T)=>h(w,M,T)&&hn(f,w,M)>ne.half+2.5&&!this.onBridgeXZ(w,M),p=e.ax==="x"?0:Math.PI/2,g=e.ax==="x"?e.k==="n"?-Math.PI/2:Math.PI/2:e.k==="w"?0:Math.PI,x=(t.x0+t.x1)/2,m=(t.z0+t.z1)/2,_=f.stations.some(w=>Math.hypot(w.x-x,w.z-m)<220),v=t.dtype,y=v==="residential"||v==="oldtown"||v==="mixed",b=n.kind==="lane"||n.kind==="alley";if(i>=2){if(u.chance(.4)){let w=u.chance(.5)?e.a0+u.range(6,10):e.a1-u.range(6,10),[M,T]=a(w,.55);d(M,T,.8)&&(_d(l,M,T,o),c(M,T,.8))}if(i>=3&&r>20&&u.chance(.3)){let[w,M]=a(e.a0+u.range(8,r-8),i-.45);d(w,M,1)&&(vd(l,w,M,o,u),c(w,M,1))}if((v==="upscale"||v==="office"||v==="towers")&&i>=4)for(let w=e.a0+10;w<e.a1-10;w+=u.range(12,20)){let[M,T]=a(w,i-.9);d(M,T,1.7)&&(bd(l,M,T,p,u.range(2,3.2),u),c(M,T,1.7))}if(_&&i>=3&&u.chance(.5)){let w=u.int(5,12),M=e.a0+u.range(6,Math.max(6.1,r-6-w*.6)),[T,P]=a(M+w*.3,i-.6);d(T,P,w*.32)&&(wd(l,T,P,p,w,u),c(T,P,w*.32))}if((v==="neon"||v==="entertainment"||v==="mixed")&&u.chance(.35)){let w=e.a0+u.range(4,r-4);for(let M=0;M<u.int(1,4);M++){let[T,P]=a(w+M*.9,i-.7);d(T,P,.5)&&(Fa(l,T,P,o+Math.PI+u.range(-.2,.2),u),c(T,P,.5))}}}if(y&&r>12){if(u.chance(b?.35:.15)){let w=e.a0+u.range(5,r-5),[M,T]=i>1.8?a(w,i-.6):a(w,-.75);d(M,T,1)&&(yd(l,M,T,o+Math.PI,u),c(M,T,1))}if(u.chance(v==="oldtown"?.3:.15)){let w=e.a0+u.range(5,r-5),[M,T]=i>1.5?a(w,i-.3):a(w,-.35);d(M,T,.8)&&(Sd(l,M,T,o,u),c(M,T,.8))}if(u.chance(v==="oldtown"?.14:.05)){let w=e.a0+u.range(3,6),[M,T]=a(w,i+.7);d(M,T,.9)&&!this.blockedByBuilding(M,T,t)&&(Md(l,M,T,o,u),c(M,T,.9))}}if(n.kind!=="alley"&&n.w>=6){if(_&&(n.kind==="arterial"||n.kind==="street")&&u.chance(.45)){let w=u.int(2,5),M=e.a0+u.range(10,Math.max(10.1,r-10-w*5.4));for(let T=0;T<w;T++){let[P,R]=a(M+T*5.4,-1.15);hn(f,P,R)>ne.half+3&&!this.onBridgeXZ(P,R)&&qi(l,P,R,g,"taxi",u)}}else if(u.chance(n.kind==="arterial"?.06:y?.18:.1)){let[w,M]=a(e.a0+u.range(10,Math.max(10.1,r-10)),b?-1:-1.15),T=v==="oldtown"||v==="residential"?u.pick(["truck","truck","kei","van"]):u.pick(["van","van","truck","sedan"]);hn(f,w,M)>ne.half+3&&!this.onBridgeXZ(w,M)&&qi(l,w,M,g,T,u)}if(n.kind==="street"&&n.w>=7&&u.chance(.05)){let[w,M]=a(e.a0+r*u.range(.3,.7),-.45);hn(f,w,M)>ne.half+6&&!this.onBridgeXZ(w,M)&&Ed(l,w,M,o,u)}}}onBridgeXZ(t,e){for(let n of this.city.bridges)if(t>n.x0-2&&t<n.x1+2&&e>n.z0-2&&e<n.z1+2)return!0;return!1}blockedByBuilding(t,e,n){for(let i of n.lots){let r=i.b;if(!(!r||!r.shells.length)){for(let a of r.shells)if(t>a.x0-.9&&t<a.x1+.9&&e>a.z0-.9&&e<a.z1+.9)return!0}}return!1}pocketPark(t,e,n){let i=e.mb,r={x0:t.x0+t.sw.w+.3,z0:t.z0+t.sw.n+.3,x1:t.x1-t.sw.e-.3,z1:t.z1-t.sw.s-.3};i.reset().white().mat(S.GRASS,0,Ne).flat(r.x0+2,r.z0+2,r.x1-2,r.z1-2,At+.02,4);let a=(r.x0+r.x1)/2,o=(r.z0+r.z1)/2;i.mat(S.PAINT).hex("#e8a020"),i.box(a-1.2,At,o-.6,a-.2,At+2,o+.6),i.hex("#3a8ae8").quad(a-.2,At+2,o-.5,a-.2,At+2,o+.5,a+2.5,At+.3,o+.5,a+2.5,At+.3,o-.5),e.box(a-1.2,0,o-.6,a-.2,At+2,o+.6),i.mat(S.METAL).hex("#d84a3a");let l=a-5,c=o+4;i.beam(l-2,At,c,l-1.5,At+2.4,c,.08,.08).beam(l+2,At,c,l+1.5,At+2.4,c,.08,.08),i.beam(l-1.5,At+2.4,c,l+1.5,At+2.4,c,.08,.08),i.hex("#333").box(l-1,At+.45,c-.2,l-.4,At+.5,c+.2).box(l+.4,At+.45,c-.2,l+1,At+.5,c+.2),i.mat(S.DIRT).hex("#d8c8a0").box(a+3,At,o-5,a+6,At+.2,o-2,{tile:2}),i.reset();for(let h=0;h<6;h++){let f=n.chance(.5)?n.range(r.x0+1,r.x0+3):n.range(r.x1-3,r.x1-1),u=n.range(r.z0+1,r.z1-1);cn(e,f,u,n.pick(["cherry","zelkova","ginkgo","cherry"]),n.range(.8,1.1),At)}$n(i,a,r.z0+3,0),$n(i,a+3,r.z1-3,Math.PI),Ln(e,a-6,o-4,0,"classic",.1),Ln(e,a+6,o+4,Math.PI,"classic",.15),ds(e,r.x0+.9,o,Math.PI/2,2),i.mat(S.F_BLANK).hex("#d8d0c0").box(r.x1-4,At,r.z0+1,r.x1-1,At+2.6,r.z0+3.5),i.mat(S.ROOF_TILE_GREY).hex("#ffffff").hipRoof(r.x1-4,r.z0+1,r.x1-1,r.z0+3.5,At+2.6,.8,.3),i.reset(),e.box(r.x1-4,0,r.z0+1,r.x1-1,3.4,r.z0+3.5)}nodeDetail(t,e){let n=e.rng;if(t.signal){let i=t.wx/2+1.2,r=t.wz/2+1.2,a=[[-i,-r],[i,-r],[i,r],[-i,r]];if(a.forEach(([o,l],c)=>{let h=t.x+o,f=t.z+l;if(bi(this.city,h,f)<1)return;let u=e.mb;u.reset().mat(S.METAL).hex("#8a9096").cyl(h,0,f,.1,.09,5.8,6,1),e.box(h-.12,0,f-.12,h+.12,5.8,f+.12);let d=c%2===0,p=c===0||c===3?1:-1,g,x,m;d?(g=0,x=-Math.sign(l)*4.5,m=o<0?-Math.PI/2:Math.PI/2):(g=-Math.sign(o)*4.5,x=0,m=l<0?Math.PI:0);let _=h+g,v=f+x;u.beam(h,5.6,f,_,5.6,v,.1,.1),u.at(_,5.25,v,m).mat(S.METAL).hex("#3a3e44").box(-1,0,-.18,1,.5,0),u.hex("#111").box(-1.2,.48,-.25,1.2,.52,.05);for(let b of[-.65,0,.65])u.hex("#1a1a1a").cyl(b,.25,0,.17,.17,.01,8,0);u.reset(),e.signals.push({kind:"car",x:_,y:5.5,z:v,yaw:m,node:t,axis:d?"x":"z"});let y=d?l<0?0:Math.PI:o<0?Math.PI/2:-Math.PI/2;if(u.at(h,2.6,f,y).mat(S.METAL).hex("#3a3e44").box(-.2,0,.1,.2,.8,.35),u.reset(),e.signals.push({kind:"ped",x:h,y:2.6,z:f,yaw:y,node:t,axis:d?"z":"x"}),n.chance(.5)){let b=li["plaque_"+this.city.districtAt(t.x,t.z).id];b&&(e.sb.at(h,0,f,m+Math.PI).mat(0,.3,0,1).white().sign(0,4.2,.12,1.1,.42,0,b,!0,!1),e.sb.reset())}}),t.major)for(let[o,l]of a){let c=t.x+o*1.05,h=t.z+l*1.05;e.mb.reset().mat(S.TACTILE).hex("#ffffff").flat(c-.9,h-.9,c+.9,h+.9,At+.005,.6)}}else if(t.roads.length>=2&&t.roads.every(i=>i.kind==="lane"||i.kind==="alley"||i.kind==="street")){if(n.chance(.55)&&t.wx>0&&t.wz>0){let i=n.sign(),r=n.sign(),a=t.x+i*(t.wx/2+.4),o=t.z+r*(t.wz/2+.4);bi(this.city,a,o)>1&&(hd(e,a,o,Math.atan2(-i,-r)),e.box(a-.1,0,o-.1,a+.1,3,o+.1))}if(n.chance(.3)&&t.wx>0){let i=t.x-t.wx/2-.5,r=t.z+t.wz/2+.5;bi(this.city,i,r)>1&&fd(e,i,r,n.pick([0,Math.PI/2]),n.int(0,5))}}if(t.scramble)for(let[i,r]of[[-1,-1],[1,-1],[1,1],[-1,1]])Ln(e,t.x+i*(t.wx/2+2.5),t.z+r*(t.wz/2+2.5),Math.atan2(-i,-r),"modern",.05)}bridgeDetail(t,e){let n=t.road,i=e.mb,r=t.a1-t.a0;for(let a of[-1,1])for(let o=t.a0+3;o<t.a1-2;o+=Math.max(8,r/3)){let l=t.axis==="x"?o:n.c+a*(n.w/2+.3),c=t.axis==="x"?n.c+a*(n.w/2+.3):o,h=t.axis==="x"?a<0?0:Math.PI:a<0?Math.PI/2:-Math.PI/2;Ln(e,l,c,h,"classic",.1+e.rng.next()*.1)}if(i.reset().mat(S.METAL).hex("#4a5a6a"),t.axis==="x")for(let a of[n.z0-.3,n.z1+.3])i.box(t.a0,.9,a-.04,t.a1,1.25,a+.04);else for(let a of[n.x0-.3,n.x1+.3])i.box(a-.04,.9,t.a0,a+.04,1.25,t.a1)}riverDetail(t,e){let n=this.city,i=n.river.pts,r=new $t(t.id*31+5);e.rng=r;let a=ne.half,o=(u,d)=>u>=t.x0&&u<t.x1&&d>=t.z0&&d<t.z1,l=(u,d)=>n.bridges.some(p=>u>p.x0-1&&u<p.x1+1&&d>p.z0-1&&d<p.z1+1),c=(u,d)=>{let p=i[Math.max(0,u-1)],g=i[Math.min(i.length-1,u+1)],x=g[0]-p[0],m=g[1]-p[1],_=Math.hypot(x,m)||1;return[i[u][0]-m/_*d,i[u][1]+x/_*d,x/_,m/_]},h=e.mb,f={1:null,"-1":null};for(let u=0;u<i.length-1;u++)for(let d of[1,-1]){let p=c(u,d*(a+.25)),g=c(u+1,d*(a+.25)),x=(p[0]+g[0])/2,m=(p[1]+g[1])/2;if(o(x,m)){if(l(x,m)){f[d]=null;continue}if(h.reset().mat(S.METAL).hex("#5a6a5a"),h.beam(p[0],At+1.05,p[1],g[0],At+1.05,g[1],.06,.06),h.beam(p[0],At+.55,p[1],g[0],At+.55,g[1],.04,.04),h.at(p[0],At,p[1],0).cyl(0,0,0,.05,.05,1.1,4,1),h.reset(),e.seg(p[0],p[1],g[0],g[1],-5,At+1.1,.08),u%2===0){let _=c(u,d*(a+3.2));if(o(_[0],_[1])&&!l(_[0],_[1])&&!this.nearRoad(_[0],_[1]))if(u%4===0)cn(e,_[0],_[1],"cherry",r.range(1,1.3),At);else{h.reset().mat(S.WOOD).hex("#6a4a30").at(_[0],At,_[1],0).cbox(0,0,0,.14,2.6,.14),h.reset();let v={x:_[0],y:At+2.5,z:_[1]};Un(e,_[0],At+1.9,_[1],r.range(.05,.25),.9,"bonbori"),f[d]&&Math.hypot(f[d].x-v.x,f[d].z-v.z)<30&&Sr(h,f[d],v,.4,.02),f[d]=v,e.box(_[0]-.1,0,_[1]-.1,_[0]+.1,2.6,_[1]+.1)}}}}}nearRoad(t,e){let n=this.city.chunkAt(t,e);for(let i of n.roads)if(t>i.x0-1.5&&t<i.x1+1.5&&e>i.z0-1.5&&e<i.z1+1.5)return!0;return!1}};function dv(s="#0c1a20"){let t={...Ot,uDeep:{value:new ft(s).convertSRGBToLinear()},uSunDirW:{value:new U(0,1,0)},uSunColW:{value:new ft(1,1,1)},uSkyCol:{value:new ft(.3,.4,.6)}};return new ge({uniforms:t,side:_n,vertexShader:`
      varying vec3 vW; varying vec4 vR; uniform mat4 uReflMat;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz; vR = uReflMat * w;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,fragmentShader:`
      uniform sampler2D uRefl; uniform float uReflOn; uniform float uTime; uniform float uRain; uniform float uNight;
      uniform vec3 uFogColor; uniform float uFogDensity; uniform vec3 uDeep; uniform vec3 uSunDirW; uniform vec3 uSunColW; uniform vec3 uSkyCol;
      varying vec3 vW; varying vec4 vR;
      float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
      float hgt(vec2 p) {
        float t = uTime;
        return vn(p * 0.35 + vec2(t * 0.12, t * 0.05)) * 0.6 + vn(p * 0.9 - vec2(t * 0.09, -t * 0.13)) * 0.3 + vn(p * 2.3 + vec2(t * 0.3, t * 0.21)) * 0.1;
      }
      float rings(vec2 p) {
        vec2 c = floor(p); vec2 f = fract(p) - 0.5;
        float s = 0.0;
        for (int k = 0; k < 2; k++) {
          float ph = fract(uTime * 0.9 + h12(c + float(k) * 7.1));
          vec2 o = vec2(h12(c + 1.3 + float(k)), h12(c + 2.7 + float(k))) - 0.5;
          float d = length(f - o * 0.6);
          s += sin(clamp((d - ph * 0.5) * 40.0, -3.1416, 3.1416)) * (1.0 - ph) * smoothstep(0.5, 0.0, d);
        }
        return s;
      }
      void main() {
        vec2 p = vW.xz;
        float e = 0.15;
        float h0 = hgt(p);
        vec3 n = normalize(vec3(hgt(p - vec2(e, 0.0)) - hgt(p + vec2(e, 0.0)), 0.6, hgt(p - vec2(0.0, e)) - hgt(p + vec2(0.0, e))));
        if (uRain > 0.01) {
          float r1 = rings(p * 1.6) * uRain;
          float r2 = rings(p * 1.6 + vec2(0.01, 0.0)) * uRain;
          float r3 = rings(p * 1.6 + vec2(0.0, 0.01)) * uRain;
          n = normalize(n + vec3(r1 - r2, 0.0, r1 - r3) * 3.0);
        }
        vec3 V = normalize(cameraPosition - vW);
        float ndv = clamp(dot(n, V), 0.0, 1.0);
        float fres = 0.02 + 0.98 * pow(1.0 - ndv, 5.0);
        vec3 refl = uSkyCol;
        if (uReflOn > 0.5) {
          vec4 rc = vR; rc.xy += n.xz * 0.9 * rc.w * 0.05;
          refl = texture2DProj(uRefl, rc).rgb;
        }
        vec3 col = uDeep * (0.5 + 0.5 * (1.0 - uNight)) + refl * mix(0.35, 1.0, fres);
        vec3 H = normalize(uSunDirW + V);
        col += uSunColW * pow(max(dot(n, H), 0.0), 220.0) * 4.0 * step(0.0, uSunDirW.y);
        float d = length(cameraPosition - vW);
        float fog = 1.0 - exp(-uFogDensity * uFogDensity * d * d);
        col = mix(col, uFogColor, fog);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}function fp(s,t){let e=dv("#0e1c22"),n=s.river.pts,i=[],r=[],a=ne.half+.2;for(let f=0;f<n.length;f++){let u=n[Math.max(0,f-1)],d=n[Math.min(n.length-1,f+1)],p=d[0]-u[0],g=d[1]-u[1],x=Math.hypot(p,g)||1;if(i.push(n[f][0]-g/x*a,ne.water,n[f][1]+p/x*a),i.push(n[f][0]+g/x*a,ne.water,n[f][1]-p/x*a),f>0){let m=f*2;r.push(m-2,m,m-1,m-1,m,m+1)}}let o=new Ee;o.setAttribute("position",new ee(i,3)),o.setIndex(r),o.computeBoundingSphere();let l=new ye(o,e);t.add(l);let c=new Oi(9e3,12e3,1,1);c.rotateX(-Math.PI/2),c.translate(ae.coastX+4500,-1.2,0);let h=new ye(c,e);return t.add(h),{mat:e,river:l,bay:h}}function up(s,t,e){let n=[],i=[],r=[],a=[],o=0;for(let d of s.buildings)for(let p of d.screens||[]){let g=p.F,x=.25,m=p.x-p.w/2,_=p.x+p.w/2,v=p.y0,y=p.y0+p.h,b=[[m,v],[_,v],[_,y],[m,y]],w=Math.random();for(let[M,T]of b)n.push(g.wx(M,x),g.oy+T,g.wz(M,x)),i.push(M===m?0:1,T===v?0:1),r.push(w,p.w/p.h);a.push(o,o+1,o+2,o,o+2,o+3),o+=4}if(!o)return null;let l=new Ee;l.setAttribute("position",new ee(n,3)),l.setAttribute("uv",new ee(i,2)),l.setAttribute("aSeed",new ee(r,2)),l.setIndex(a),l.computeBoundingSphere();let c=[...kt.billboard||[],...kt.poster||[]].slice(0,32),h=c.map(d=>new ve(d.u0,d.v0,d.u1,d.v1));for(;h.length<32;)h.push(h[h.length%Math.max(1,c.length)]||new ve(0,0,1,1));let f=new ge({uniforms:{uAtlas:{value:e},uRects:{value:h},uTime:Ot.uTime,uNight:Ot.uNight,uFogColor:Ot.uFogColor,uFogDensity:Ot.uFogDensity},vertexShader:`
      attribute vec2 aSeed; varying vec2 vUv; varying vec2 vSeed; varying float vDist;
      void main(){ vUv = uv; vSeed = aSeed; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,fragmentShader:`
      uniform sampler2D uAtlas; uniform vec4 uRects[32]; uniform float uTime; uniform float uNight; uniform vec3 uFogColor; uniform float uFogDensity;
      varying vec2 vUv; varying vec2 vSeed; varying float vDist;
      float h(float x){ return fract(sin(x * 91.7) * 43758.5); }
      vec3 hue(float t){ return 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.0, 0.33, 0.67))); }
      vec3 slide(float k, vec2 uv) {
        int i = int(mod(k, 32.0));
        vec4 r = uRects[0];
        for (int j = 0; j < 32; j++) if (j == i) r = uRects[j];
        // fit the ad into the screen (letterbox on a coloured wash)
        float mode = h(k * 3.1);
        vec3 bg = hue(h(k) + uTime * 0.02) * 0.35;
        if (mode < 0.3) {
          // full-screen colour animation with stripes / circles
          float t = uTime * (0.5 + h(k + 1.0));
          float pat = mode < 0.15 ? step(0.5, fract(uv.x * 6.0 - t)) : smoothstep(0.42, 0.4, length(fract(uv * vec2(vSeed.y, 1.0) * 2.0 - t * 0.2) - 0.5));
          return mix(bg, hue(h(k + 2.0) + t * 0.05), pat);
        }
        vec2 q = (uv - 0.5) * vec2(1.06, 1.12) + 0.5;
        if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return bg;
        vec2 a = vec2(mix(r.x, r.z, q.x), mix(r.y, r.w, q.y));
        return texture2D(uAtlas, a).rgb;
      }
      void main(){
        float sp = 7.0 + vSeed.x * 5.0;
        float t = uTime / sp + vSeed.x * 50.0;
        float k = floor(t), f = fract(t);
        vec2 uv = vUv;
        // slow push-in on each slide
        vec2 zuv = (uv - 0.5) * (1.0 - f * 0.06) + 0.5;
        vec3 c = slide(k, zuv);
        float w = smoothstep(0.92, 1.0, f);
        if (w > 0.0) { vec3 c2 = slide(k + 1.0, uv); c = mix(c, c2, step(uv.x, (w - 0.0) * 1.1)); }
        // LED texture: pixel grid + scanline
        vec2 px = fract(vUv * vec2(160.0 * vSeed.y, 160.0));
        float grid = 0.75 + 0.25 * smoothstep(0.5, 0.2, abs(px.x - 0.5)) * smoothstep(0.5, 0.2, abs(px.y - 0.5));
        c *= grid * (0.95 + 0.05 * sin(vUv.y * 600.0 + uTime * 30.0));
        float bright = mix(1.0, 2.6, uNight);
        c *= bright;
        float fog = 1.0 - exp(-uFogDensity * uFogDensity * vDist * vDist);
        gl_FragColor = vec4(mix(c, uFogColor, fog * 0.85), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),u=new ye(l,f);return u.layers.enable(1),t.add(u),u}var pv=`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;
  }`,mv=`
  uniform vec3 uSunDir; uniform vec3 uMoonDir;
  uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uGround; uniform vec3 uSunCol; uniform vec3 uGlowCol;
  uniform float uNightS; uniform float uCloud; uniform float uTime; uniform float uOvercast; uniform float uMoonPhase;
  uniform vec3 uCityGlow; uniform float uFuji;
  varying vec3 vDir;
  float h13(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += vn(p) * a; p = p * 2.03 + 17.1; a *= 0.5; } return s; }
  void main() {
    vec3 d = normalize(vDir);
    float y = d.y;
    // base gradient
    float t = pow(clamp(y, 0.0, 1.0), 0.45);
    vec3 col = mix(uHorizon, uZenith, t);
    if (y < 0.0) col = mix(uHorizon, uGround, clamp(-y * 6.0, 0.0, 1.0));
    // sun glow + disc
    float sd = max(dot(d, uSunDir), 0.0);
    col += uGlowCol * pow(sd, 6.0) * 0.35 * (1.0 - uOvercast * 0.8);
    col += uSunCol * pow(sd, 2500.0) * 30.0 * (1.0 - uOvercast) * step(0.0, uSunDir.y + 0.03);
    // city light pollution near the horizon at night
    col += uCityGlow * uNightS * exp(-max(y, 0.0) * 7.0) * (0.6 + 0.4 * uOvercast);
    // stars
    if (y > 0.0 && uNightS > 0.01) {
      vec3 sp = d * 420.0;
      vec3 cell = floor(sp);
      float h = h13(cell);
      float star = step(0.9975, h) * smoothstep(0.5, 0.0, length(fract(sp) - 0.5));
      float tw = 0.6 + 0.4 * sin(uTime * (2.0 + h * 5.0) + h * 40.0);
      col += vec3(0.85, 0.9, 1.0) * star * tw * uNightS * (1.0 - uOvercast) * smoothstep(0.0, 0.25, y) * 1.4;
    }
    // moon
    float md = dot(d, uMoonDir);
    if (md > 0.9993) {
      vec2 q = vec2(dot(d, normalize(cross(uMoonDir, vec3(0, 1, 0)))), d.y - uMoonDir.y);
      float lit = smoothstep(-0.2, 0.2, q.x * 900.0 * uMoonPhase + 0.3);
      float crater = 0.85 + 0.15 * vn(q * 6000.0);
      col = mix(col, vec3(1.0, 0.97, 0.9) * 3.2 * crater * mix(0.08, 1.0, lit), smoothstep(0.9993, 0.9996, md) * (1.0 - uOvercast * 0.9));
    }
    col += vec3(0.55, 0.6, 0.75) * pow(max(md, 0.0), 300.0) * 0.6 * uNightS * (1.0 - uOvercast * 0.7);
    // distant mountain silhouette (to the south-west) with snow cap
    float az = atan(d.z, d.x);
    float fa = az - 2.55;
    float prof = 0.0;
    prof = max(prof, 0.055 - abs(fa) * 0.22);
    prof = max(prof, 0.012 - abs(fa + 0.5) * 0.03 + vn(vec2(az * 30.0, 2.0)) * 0.006);
    prof = max(prof, 0.01 + vn(vec2(az * 12.0, 7.0)) * 0.012);
    if (y > -0.02 && y < prof && uFuji > 0.0) {
      vec3 mcol = mix(uHorizon * 0.55, uZenith * 0.4, 0.4);
      float snow = smoothstep(prof - 0.016, prof - 0.012, y) * step(abs(fa), 0.2);
      mcol = mix(mcol, uHorizon * 1.25 + uSunCol * 0.05, snow * 0.8);
      col = mix(col, mcol, uFuji * 0.85 * (1.0 - uOvercast));
    }
    // clouds on a virtual plane
    if (y > 0.0) {
      vec2 cp = d.xz / (y + 0.08) * 1.8 + vec2(uTime * 0.004, uTime * 0.0017);
      float n = fbm(cp);
      float cov = mix(0.62, 0.25, uCloud);
      float c = smoothstep(cov, cov + 0.28, n);
      float shade = 0.65 + 0.35 * smoothstep(0.3, 0.9, fbm(cp * 1.7 + 3.0));
      vec3 ccol = mix(uHorizon * 1.1, vec3(1.0), 0.35) * shade;
      ccol += uGlowCol * pow(sd, 3.0) * 0.6;
      ccol = mix(ccol, uCityGlow * 0.9 + uZenith * 0.6, uNightS);
      col = mix(col, ccol, c * smoothstep(0.0, 0.12, y) * 0.92);
    }
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,Wa=class{constructor(t){this.uniforms={uSunDir:{value:new U(0,1,0)},uMoonDir:{value:new U(0,-1,0)},uZenith:{value:new ft},uHorizon:{value:new ft},uGround:{value:new ft},uSunCol:{value:new ft},uGlowCol:{value:new ft},uCityGlow:{value:new ft("#4a3448")},uNightS:{value:0},uCloud:{value:.3},uOvercast:{value:0},uTime:Ot.uTime,uMoonPhase:{value:.6},uFuji:{value:1}};let e=new ge({uniforms:this.uniforms,vertexShader:pv,fragmentShader:mv,side:dn,depthWrite:!1,depthTest:!0,fog:!1});this.mesh=new ye(new As(5e3,48,24),e),this.mesh.frustumCulled=!1,this.mesh.renderOrder=-10,this.mesh.layers.enableAll(),t.add(this.mesh)}follow(t){this.mesh.position.copy(t.position)}},Bt=s=>new ft(s).convertSRGBToLinear(),Nc=[{e:-18,zen:Bt("#04060e"),hor:Bt("#141626"),sun:Bt("#000000"),glow:Bt("#000000"),hemiS:Bt("#1a2238"),hemiG:Bt("#0a0a0e"),fog:Bt("#0d0f1a")},{e:-8,zen:Bt("#0a1028"),hor:Bt("#2a2440"),sun:Bt("#3a2a40"),glow:Bt("#3a2038"),hemiS:Bt("#22304e"),hemiG:Bt("#100e14"),fog:Bt("#1a1a2c")},{e:-2,zen:Bt("#1c2a58"),hor:Bt("#80607e"),sun:Bt("#ff8a5a"),glow:Bt("#d87a64"),hemiS:Bt("#4a5a8a"),hemiG:Bt("#2a1e22"),fog:Bt("#5a4466")},{e:3,zen:Bt("#3a5a9a"),hor:Bt("#f0b494"),sun:Bt("#ffa060"),glow:Bt("#f0a070"),hemiS:Bt("#8a94b4"),hemiG:Bt("#4a3a30"),fog:Bt("#a8949a")},{e:12,zen:Bt("#4a7ac0"),hor:Bt("#e8d0b8"),sun:Bt("#ffe0b0"),glow:Bt("#ffd0a0"),hemiS:Bt("#b8c4dc"),hemiG:Bt("#6a6050"),fog:Bt("#c8ccd4")},{e:35,zen:Bt("#3a72c8"),hor:Bt("#c4d8ec"),sun:Bt("#fff4e4"),glow:Bt("#fff0d8"),hemiS:Bt("#c8d2e2"),hemiG:Bt("#7a7466"),fog:Bt("#b8c8dc")},{e:90,zen:Bt("#2c68c8"),hor:Bt("#bcd4ee"),sun:Bt("#ffffff"),glow:Bt("#fff8ec"),hemiS:Bt("#ccd6e6"),hemiG:Bt("#80786a"),fog:Bt("#b4c6dc")}];function gv(s,t){let e=0;for(;e<Nc.length-2&&s>Nc[e+1].e;)e++;let n=Nc[e],i=Nc[e+1],r=Qt((s-n.e)/(i.e-n.e),0,1);for(let a of["zen","hor","sun","glow","hemiS","hemiG","fog"])t[a].copy(n[a]).lerp(i[a],r);return t}var Dc=class{constructor(){this.hours=20.5,this.speed=1/60,this.paused=!1,this.sunDir=new U,this.moonDir=new U,this.pal={zen:new ft,hor:new ft,sun:new ft,glow:new ft,hemiS:new ft,hemiG:new ft,fog:new ft},this.day=0}update(t){this.paused||(this.hours+=t*this.speed,this.hours>=24&&(this.hours-=24,this.day++));let e=this.hours,n=(e-5.33)/13.33*Math.PI;this.sunDir.set(Math.cos(n),Math.sin(n)*.86,Math.sin(Math.max(0,Math.min(Math.PI,n)))*.42+.08).normalize();let i=n+Math.PI+.35;this.moonDir.set(Math.cos(i)*.9,Math.sin(i)*.75,.35).normalize(),this.elev=Math.asin(this.sunDir.y)*180/Math.PI,gv(this.elev,this.pal),this.night=Ns(6,-7,this.elev),this.lamps=Ns(10,-9,this.elev);let r;e>=17||e<.5?r=.95:e<4.5?r=ln(.95,.42,Ns(.5,3,e)):r=ln(.42,.75,Ns(4.5,6.5,e)),this.occ=r}label(){let t=Math.floor(this.hours),e=Math.floor((this.hours-t)*60);return String(t).padStart(2,"0")+":"+String(e).padStart(2,"0")}},zc=class{constructor(t){this.hemi=new ea(16777215,4473924,1),t.add(this.hemi),this.sun=new ra(16777215,1),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048);let e=this.sun.shadow.camera;e.left=-110,e.right=110,e.top=110,e.bottom=-110,e.near=10,e.far=900,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.6,t.add(this.sun),t.add(this.sun.target),this.fogColor=new ft}update(t,e,n,i,r,a){let o=t.pal,l=e.overcast,c=1-t.night,h=t.sunDir.y<.02,f=h?t.moonDir:t.sunDir,u=600;this.sun.position.set(r.x+f.x*u,r.y+Math.max(.08,f.y)*u,r.z+f.z*u),this.sun.target.position.copy(r);let d=h?.22*Ns(0,.25,t.moonDir.y)*(1-l*.85):3.2*Ns(-.02,.12,t.sunDir.y)*(1-l*.75);this.sun.intensity=d,h?this.sun.color.set("#9fb4ff").convertSRGBToLinear():this.sun.color.copy(o.sun),this.sun.castShadow=d>.05&&this.shadowsEnabled!==!1;let p=new ft(.32,.34,.38);this.hemi.color.copy(o.hemiS).lerp(p,l*.6*c),this.hemi.groundColor.copy(o.hemiG),this.hemi.intensity=ln(.55,1.55,c)*(1-l*.25),this.fogColor.copy(o.fog);let g=new ft(.32,.34,.37).multiplyScalar(ln(.12,1,c));this.fogColor.lerp(g,l*.7),t.night>0&&this.fogColor.lerp(new ft("#2a2236").convertSRGBToLinear(),t.night*.45),i.fog.color.copy(this.fogColor),i.fog.density=ln(.0011,.0034,l)*(1+e.mist*1.5)*ln(1.15,1,c),Ot.uFogColor.value.copy(this.fogColor),Ot.uFogDensity.value=i.fog.density;let x=n.uniforms;x.uSunDir.value.copy(t.sunDir),x.uMoonDir.value.copy(t.moonDir),x.uZenith.value.copy(o.zen).lerp(new ft(.2,.22,.25).multiplyScalar(ln(.08,1,c)),l*.85),x.uHorizon.value.copy(o.hor).lerp(this.fogColor,.35+l*.6),x.uGround.value.copy(this.fogColor).multiplyScalar(.6),x.uSunCol.value.copy(o.sun),x.uGlowCol.value.copy(o.glow),x.uNightS.value=t.night,x.uCloud.value=e.clouds,x.uOvercast.value=l,x.uFuji.value=1-e.mist,Ot.uNight.value=Math.max(t.night,l*.35*c+0),Ot.uLamps.value=Math.min(1,t.lamps+l*.45),Ot.uOcc.value=t.occ,a.toneMappingExposure=ln(1.05,.95,c)*(1+l*.15*c)}};var Fc={clear:{clouds:.15,overcast:0,rain:0,mist:0},cloudy:{clouds:.75,overcast:.35,rain:0,mist:.15},rain:{clouds:1,overcast:.85,rain:.75,mist:.35},storm:{clouds:1,overcast:1,rain:1,mist:.5},mist:{clouds:.5,overcast:.5,rain:0,mist:1},drizzle:{clouds:.9,overcast:.6,rain:.3,mist:.3}},dp=Object.keys(Fc),Oc=class{constructor(t){this.rng=new $t(Date.now()&65535),this.state="drizzle",this.target={...Fc[this.state]},Object.assign(this,{clouds:this.target.clouds,overcast:this.target.overcast,rain:this.target.rain,mist:this.target.mist}),this.wet=.8,this.timer=240,this.auto=!0;let e=9e3,n=new Float32Array(e*2*3),i=new Float32Array(e*2),r=new $t(5);for(let h=0;h<e;h++){let f=r.range(-30,30),u=r.range(0,30),d=r.range(-30,30);n.set([f,u,d,f,u,d],h*6),i[h*2]=0,i[h*2+1]=1}let a=new Ee;a.setAttribute("position",new Be(n,3)),a.setAttribute("aEnd",new Be(i,1)),this.rainMat=new ge({uniforms:{uTime:Ot.uTime,uCam:{value:new U},uRainI:{value:0},uNight:Ot.uNight,uWind:Ot.uWind,uCol:{value:new ft}},vertexShader:`
        attribute float aEnd; uniform float uTime; uniform vec3 uCam; uniform float uWind; varying float vA; varying float vEnd;
        void main() {
          vec3 p = position;
          float sp = 16.0 + fract(p.x * 13.1 + p.z * 7.7) * 6.0;
          float y = mod(p.y - uTime * sp, 30.0);
          vec3 w = vec3(p.x, y, p.z);
          w.xz = mod(w.xz - uCam.xz + 30.0, 60.0) - 30.0;
          w.y += uCam.y - 12.0;
          vec3 drift = vec3(0.35 + uWind * 0.6, -1.0, 0.18) * 0.065 * sp * aEnd;
          w += drift;
          vec3 wp = vec3(w.x + uCam.x, w.y, w.z + uCam.z);
          vA = (1.0 - smoothstep(10.0, 30.0, length(w.xz))) * (aEnd > 0.5 ? 0.0 : 1.0);
          vEnd = aEnd;
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }`,fragmentShader:`
        uniform float uRainI; uniform vec3 uCol; varying float vA; varying float vEnd;
        void main(){ gl_FragColor = vec4(uCol * (vA * 0.65 + 0.04) * uRainI, 1.0); }`,transparent:!0,depthWrite:!1,blending:Bi}),this.rainMesh=new qr(a,this.rainMat),this.rainMesh.frustumCulled=!1,this.rainMesh.renderOrder=5,t.add(this.rainMesh);let o=700,l=new Float32Array(o*3);for(let h=0;h<o;h++)l.set([r.range(-25,25),r.range(0,14),r.range(-25,25)],h*3);let c=new Ee;c.setAttribute("position",new Be(l,3)),this.petalMat=new ge({uniforms:{uTime:Ot.uTime,uCam:{value:new U},uAmt:{value:0},uPx:{value:1}},vertexShader:`
        uniform float uTime; uniform vec3 uCam; uniform float uAmt; uniform float uPx; varying float vA; varying float vS;
        void main(){
          vec3 p = position;
          float s = fract(sin(dot(p.xz, vec2(12.9, 78.2))) * 43758.5);
          float t = uTime * (0.25 + s * 0.2);
          vec3 w = vec3(p.x + uTime * 0.6 + sin(t * 3.0 + s * 9.0) * 1.2, mod(p.y - uTime * (0.45 + s * 0.3), 14.0), p.z + cos(t * 2.0 + s * 7.0) * 1.0);
          w.xz = mod(w.xz - uCam.xz + 25.0, 50.0) - 25.0;
          vec3 wp = vec3(w.x + uCam.x, w.y + uCam.y - 4.0, w.z + uCam.z);
          vA = uAmt * (1.0 - smoothstep(12.0, 25.0, length(w.xz))) * step(s, uAmt + 0.05);
          vS = s;
          vec4 mv = viewMatrix * vec4(wp, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uPx * (0.09 / -mv.z) * 900.0;
        }`,fragmentShader:`
        varying float vA; varying float vS;
        void main(){
          vec2 c = gl_PointCoord - 0.5;
          c = mat2(cos(vS * 6.0), -sin(vS * 6.0), sin(vS * 6.0), cos(vS * 6.0)) * c;
          float d = length(c * vec2(1.0, 1.8));
          if (d > 0.5 || vA < 0.01) discard;
          gl_FragColor = vec4(mix(vec3(1.0, 0.78, 0.86), vec3(1.0, 0.92, 0.95), vS) * 0.9, 1.0);
        }`}),this.petals=new Kr(c,this.petalMat),this.petals.frustumCulled=!1,t.add(this.petals),this.lightning=0,this.flash=0}set(t,e=!1){Fc[t]&&(this.state=t,this.target={...Fc[t]},e&&Object.assign(this,{clouds:this.target.clouds,overcast:this.target.overcast,rain:this.target.rain,mist:this.target.mist}),this.timer=this.rng.range(200,520))}update(t,e,n,i,r){if(this.auto&&(this.timer-=t,this.timer<=0)){let o=(this.rng.weighted,null),l={clear:["cloudy","clear","mist"],cloudy:["rain","clear","drizzle","cloudy"],rain:["drizzle","storm","cloudy"],storm:["rain"],mist:["clear","cloudy"],drizzle:["rain","cloudy","clear"]}[this.state];this.set(l[Math.floor(this.rng.next()*l.length)])}let a=1-Math.exp(-t/25);for(let o of["clouds","overcast","rain","mist"])this[o]=ln(this[o],this.target[o],a);this.rain>.05?this.wet=Math.min(1,this.wet+t*this.rain*.05):this.wet=Math.max(0,this.wet-t*(n.night>.5?.0012:.004)),Ot.uRain.value=this.rain,Ot.uWet.value=Qt(this.wet,0,1),Ot.uWind.value=.3+this.overcast*.5+(this.state==="storm"?.6:0),this.rainMat.uniforms.uCam.value.copy(e.position),this.rainMat.uniforms.uRainI.value=xv(this.rain),this.rainMat.uniforms.uCol.value.setRGB(.55,.6,.68).multiplyScalar(ln(1.1,.45,n.night)),this.rainMesh.visible=this.rain>.02,this.petalMat.uniforms.uCam.value.copy(e.position),this.petalMat.uniforms.uAmt.value=i*(1-this.rain*.7),this.petalMat.uniforms.uPx.value=r,this.petals.visible=i>.02,this.flash=Math.max(0,this.flash-t*4),this.state==="storm"&&this.rain>.8&&this.rng.chance(t*.05)&&(this.flash=1,this.thunderAt=1.5+this.rng.next()*4)}};function xv(s){return s=Qt(s,0,1),s*s*(3-2*s)}var Ar={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Hn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},_v=new Rs(-1,1,1,-1,0,1),Wf=class extends Ee{constructor(){super(),this.setAttribute("position",new ee([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ee([0,2,0,0,2,0],2))}},vv=new Wf,xs=class{constructor(t){this._mesh=new ye(vv,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,_v)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var Rr=class extends Hn{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof ge?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Wi.clone(t.uniforms),this.material=new ge({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new xs(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Va=class extends Hn{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){let i=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}},Uc=class extends Hn{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var Bc=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let n=t.getSize(new Lt);this._width=n.width,this._height=n.height,e=new ke(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Ke}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Rr(Ar),this.copyPass.material.blending=Ui,this.timer=new aa}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let e=this.renderer.getRenderTarget(),n=!1;for(let i=0,r=this.passes.length;i<r;i++){let a=this.passes[i];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),a.needsSwap){if(n){let o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}Va!==void 0&&(a instanceof Va?n=!0:a instanceof Uc&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new Lt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var kc=class extends Hn{constructor(t,e,n=null,i=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new ft}render(t,e,n){let i=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=i}};var pp={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new ft(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var Cr=class s extends Hn{constructor(t,e=1,n,i){super(),this.strength=e,this.radius=n,this.threshold=i,this.resolution=t!==void 0?new Lt(t.x,t.y):new Lt(256,256),this.clearColor=new ft(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new ke(r,a,{type:Ke,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let f=new ke(r,a,{type:Ke,depthBuffer:!1});f.texture.name="UnrealBloomPass.h"+h,f.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(f);let u=new ke(r,a,{type:Ke,depthBuffer:!1});u.texture.name="UnrealBloomPass.v"+h,u.texture.generateMipmaps=!1,this.renderTargetsVertical.push(u),r=Math.round(r/2),a=Math.round(a/2)}let o=pp;this.highPassUniforms=Wi.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new ge({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new Lt(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new U(1,1,1),new U(1,1,1),new U(1,1,1),new U(1,1,1),new U(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Wi.clone(Ar.uniforms),this.blendMaterial=new ge({uniforms:this.copyUniforms,vertexShader:Ar.vertexShader,fragmentShader:Ar.fragmentShader,premultipliedAlpha:!0,blending:Bi,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new ft,this._oldClearAlpha=1,this._basic=new Di,this._fsQuad=new xs(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),i=Math.round(e/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new Lt(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(t,e,n,i,r){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this._fsQuad.render(t),o=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=a}_getSeparableBlurMaterial(t){let e=[],n=t/3;for(let a=0;a<t;a++)e.push(.39894*Math.exp(-.5*a*a/(n*n))/n);let i=[],r=[];for(let a=1;a<t;a+=2){let o=e[a],l=a+1<t?e[a+1]:0,c=o+l;i.push((a*o+(a+1)*l)/c),r.push(c)}return new ge({defines:{KERNEL_PAIRS:i.length},uniforms:{colorTexture:{value:null},invSize:{value:new Lt(.5,.5)},direction:{value:new Lt(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:i},gaussianWeights:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(t){return new ge({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Cr.BlurDirectionX=new Lt(1,0);Cr.BlurDirectionY=new Lt(0,1);var Xa={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var Hc=class extends Hn{constructor(){super(),this.isOutputPass=!0,this.uniforms=Wi.clone(Xa.uniforms),this.material=new lr({name:Xa.name,uniforms:this.uniforms,vertexShader:Xa.vertexShader,fragmentShader:Xa.fragmentShader}),this._fsQuad=new xs(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},te.getTransfer(this._outputColorSpace)===pe&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===ca?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===ha?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===fa?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Cs?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===da?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===pa?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===ua&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var yv={uniforms:{tDiffuse:{value:null},uTime:{value:0},uVignette:{value:.32},uGrain:{value:.035},uSat:{value:1.08},uCA:{value:.0012},uTint:{value:new U(1,1,1)},uWetLens:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
    uniform sampler2D tDiffuse; uniform float uTime; uniform float uVignette; uniform float uGrain; uniform float uSat; uniform float uCA; uniform vec3 uTint;
    varying vec2 vUv;
    float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    void main() {
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      vec2 off = c * uCA * (1.0 + r2 * 4.0);
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - off).b;
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, uSat);
      col *= uTint;
      // gentle split toning: cool shadows, warm highlights
      col += (vec3(-0.004, 0.0, 0.012)) * (1.0 - smoothstep(0.0, 0.25, l));
      col *= 1.0 - uVignette * smoothstep(0.08, 0.7, r2 * 1.6);
      col += (h12(vUv * 1931.0 + fract(uTime) * 91.0) - 0.5) * uGrain * (0.4 + 0.6 * (1.0 - smoothstep(0.0, 0.5, l)));
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }`},Gc=class{constructor(t){let e=new Kl({canvas:t,antialias:!1,powerPreference:"high-performance",stencil:!1});e.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),e.setSize(window.innerWidth,window.innerHeight,!1),e.outputColorSpace=Ue,e.toneMapping=Cs,e.toneMappingExposure=1,e.shadowMap.enabled=!0,e.shadowMap.type=nl,e.localClippingEnabled=!1,this.r=e,this.quality={scale:1,reflections:!0,shadows:!0,bloom:!0,lights:10,reflScale:.5},this.reflPlane=new zn(new U(0,1,0),-.18),this.reflCam=new rn,this.reflCam.layers.set(Ga),this.reflRT=new ke(16,16,{type:Ke,samples:0}),this.reflRT.texture.generateMipmaps=!1,this.dummyRefl=new zi(new Uint8Array([10,12,18,255]),1,1),this.dummyRefl.needsUpdate=!0,Ot.uRefl.value=this.dummyRefl,this.lights=[],this.lightScale=1.5}init(t,e){this.scene=t,this.camera=e;let n=this.r.getDrawingBufferSize(new Lt),i=new ke(n.x,n.y,{type:Ke,samples:4});this.composer=new Bc(this.r,i),this.renderPass=new kc(t,e),this.composer.addPass(this.renderPass),this.bloom=new Cr(new Lt(n.x/2,n.y/2),.45,.38,.9),this.composer.addPass(this.bloom),this.grade=new Rr(yv),this.composer.addPass(this.grade),this.composer.addPass(new Hc);for(let r=0;r<12;r++){let a=new sa(16777215,0,10,2);a.castShadow=!1,t.add(a),this.lights.push(a)}this.resize()}resize(){let t=window.innerWidth,e=window.innerHeight;this.r.setPixelRatio(Math.min(window.devicePixelRatio||1,2)*this.quality.scale),this.r.setSize(t,e,!1);let n=this.r.getDrawingBufferSize(new Lt);this.composer&&(this.composer.setPixelRatio(1),this.composer.setSize(n.x,n.y),this.bloom.setSize(n.x/2,n.y/2)),this.reflRT.setSize(Math.max(16,Math.floor(n.x*this.quality.reflScale)),Math.max(16,Math.floor(n.y*this.quality.reflScale))),this.camera&&(this.camera.aspect=t/e,this.camera.updateProjectionMatrix())}updateLights(t,e,n,i){let r=this.quality.lights,a=e.position.x,o=e.position.z,l=[];if(n>.05&&r>0)for(let c of t){if(!c.always&&c.thr>i)continue;let h=c.x-a,f=c.z-o,u=h*h+f*f;if(u>8100)continue;let d=u/(c.i*c.range);if(l.length<r)l.push([d,c]),l.length===r&&l.sort((p,g)=>p[0]-g[0]);else if(d<l[r-1][0]){let p=r-1;for(;p>0&&l[p-1][0]>d;)l[p]=l[p-1],p--;l[p]=[d,c]}}for(let c=0;c<this.lights.length;c++){let h=this.lights[c],f=l[c];if(!f||c>=r){h.intensity=0,h.visible=!1;continue}let u=f[1];h.visible=!0,h.position.set(u.x,u.y-.15,u.z),h.color.setRGB(u.r,u.g,u.b);let d=u.always?Math.max(.35,n):n;h.intensity=u.i*this.lightScale*d,h.distance=u.range*1.5,h.decay=2}}renderReflection(t){if(!this.quality.reflections){Ot.uReflOn.value=0;return}let e=this.camera,n=this.reflCam;n.copy(e,!1),n.layers.set(Ga);let i=0;n.position.set(e.position.x,2*i-e.position.y,e.position.z);let r=new U;e.getWorldDirection(r);let a=e.position.clone().add(r);a.y=2*i-a.y;let o=new U(0,1,0).applyQuaternion(e.quaternion);o.y=-o.y,n.up.copy(o),n.lookAt(a),n.far=900,n.updateProjectionMatrix(),n.updateMatrixWorld();let l=Ot.uReflMat.value;l.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),l.multiply(n.projectionMatrix).multiply(n.matrixWorldInverse);let c=this.r;Ot.uRefl.value=this.dummyRefl,Ot.uReflOn.value=0;let h=this.scene.fog;c.clippingPlanes=[this.reflPlane];let f=c.shadowMap.autoUpdate;c.shadowMap.autoUpdate=!1,c.setRenderTarget(this.reflRT),c.clear(),c.render(this.scene,n),c.setRenderTarget(null),c.shadowMap.autoUpdate=f,c.clippingPlanes=[],this.scene.fog=h,Ot.uRefl.value=this.reflRT.texture,Ot.uReflOn.value=1}render(t){this.grade.uniforms.uTime.value+=t,this.bloom.enabled=this.quality.bloom,this.r.shadowMap.enabled=this.quality.shadows,this.composer.render(t)}};var Mv=.32,Wc=1.75,mp=.5,Ya=2.4,gp=6.2,bv=9;function Si(s,t,e,n,i=-t/2){let r=new as(s,t,e);r.translate(0,i,0);let a=new ye(r,new ni({color:n,roughness:.85}));return a.castShadow=!0,a}function Sv(s={}){let t=new $e,e=new $e;e.position.y=.95,t.add(e);let n=s.jacket||"#2a2f3a",i=s.pants||"#22252c",r=s.skin||"#e0b896",a=s.hair||"#1a1412",o=s.shoes||"#e8e8e8",l=new $e;e.add(l);let c=Si(.42,.56,.24,n,.28);l.add(c);let h=Si(.34,.1,.12,n,.05);h.position.set(0,.52,-.12),l.add(h);let f=Si(.1,.08,.1,r,.04);f.position.y=.56,l.add(f);let u=new $e;u.position.y=.62,l.add(u),u.add(Si(.22,.25,.24,r,.125));let d=Si(.24,.12,.26,a,.06);d.position.y=.2,u.add(d);let p=Si(.24,.16,.06,a,.08);p.position.set(0,.08,-.11),u.add(p);let g=(T,P,R,C,D,F)=>{let I=new $e;I.position.set(T,P,0);let H=Si(C,R/2,C,D);I.add(H);let G=new $e;G.position.y=-R/2,I.add(G),G.add(Si(C*.9,R/2,C*.9,D));let B=Si(C*(F===o?1.05:.8),.1,F===o?C*1.9:C*.8,F,-.05);return B.position.set(0,-R/2,F===o?C*.4:0),G.add(B),{g:I,low:G}},x=g(-.27,.52,.62,.11,n,r),m=g(.27,.52,.62,.11,n,r);l.add(x.g,m.g);let _=g(-.11,0,.88,.15,i,o),v=g(.11,0,.88,.15,i,o);e.add(_.g,v.g);let y=Si(.32,.38,.14,s.bag||"#3a4a3a",.19);y.position.set(0,.1,-.19),l.add(y);let b=new $e,w=new ye(new As(.55,10,4,0,Math.PI*2,0,Math.PI*.42),new ni({color:"#e8f0f4",transparent:!0,opacity:.32,roughness:.1,side:_n,depthWrite:!1}));w.position.y=.55;let M=new ye(new Qr(.008,.008,.95,4),new ni({color:"#dddddd"}));return M.position.y=.1,b.add(w,M),b.position.set(.04,-.05,.12),m.low.add(b),b.visible=!1,{root:t,hips:e,torso:l,head:u,armL:x,armR:m,legL:_,legR:v,umb:b}}var Vc=class{constructor(t,e,n){this.col=e,this.input=n,this.pos=new U(-578,.14,236),this.vel=new U,this.vy=0,this.grounded=!0,this.facing=0,this.yaw=Math.PI*.75,this.pitch=-.12,this.dist=4.2,this.fp=!1,this.phase=0,this.speed=0,this.char=Sv(),t.add(this.char.root),this.camPos=new U,this.camDist=this.dist,this.inWater=0,this.umbrella="auto",this.stepEvent=0,this.noclip=!1}teleport(t,e){this.pos.set(t,0,e),this.pos.y=this.col.groundAt(t,e,200),this.pos.y>30&&(this.pos.y=this.col.groundAt(t,e,1)),this.vy=0,this.vel.set(0,0,0)}update(t,e,n){let i=this.input,r=i.consumeLook();this.yaw-=r.x*i.sens,this.pitch=Qt(this.pitch-r.y*i.sens*(i.invertY?-1:1),-1.35,1.2),this.dist=Qt(this.dist+i.consumeZoom()*.004,1.6,14),i.pressed("KeyV")&&(this.fp=!this.fp),i.pressed("KeyU")&&(this.umbrella=this.umbrella==="auto"?"off":this.umbrella==="off"?"on":"auto");let a=i.moveVec(),o=i.down("ShiftLeft")||i.down("ShiftRight")||i.gpRun,l=o&&i.down("ControlLeft"),c=a.len>.01?(l?bv:o?gp:Ya)*Math.min(1,a.len):0,h=-Math.sin(this.yaw),f=-Math.cos(this.yaw),u=-f,d=h,p=0,g=0;a.len>.01&&(p=(h*a.y+u*a.x)/a.len,g=(f*a.y+d*a.x)/a.len);let x=this.inWater>0?.45:1,m=this.grounded?12:3;if(this.vel.x=ln(this.vel.x,p*c*x,1-Math.exp(-m*t)),this.vel.z=ln(this.vel.z,g*c*x,1-Math.exp(-m*t)),a.len>.01){let b=Math.atan2(p,g)-this.facing;b=Math.atan2(Math.sin(b),Math.cos(b)),this.facing+=b*(1-Math.exp(-12*t))}i.pressed("Space")&&(this.grounded||this.inWater>0)&&(this.inWater>0&&this.tryClimbOut()||this.grounded&&(this.vy=5.2,this.grounded=!1));let _=Math.max(1,Math.ceil(Math.hypot(this.vel.x,this.vel.z)*t/.25)),v=t/_;for(let y=0;y<_;y++)this.step(v);this.speed=Math.hypot(this.vel.x,this.vel.z),this.animate(t,n),this.updateCamera(t,e)}step(t){let e=this.col,n=this.pos,i=n.x,r=n.z;n.x+=this.vel.x*t,n.z+=this.vel.z*t,this.noclip||(e.pushOut(n,n.y,Wc,Mv,mp),n.y<-1&&!e.inRiver(n.x,n.z)&&(e.inRiver(n.x,r)?n.z=r:e.inRiver(i,n.z)?n.x=i:(n.x=i,n.z=r)));let a=e.groundAt(n.x,n.z,n.y+mp);if(this.grounded&&(a>=n.y-.6?(n.y=a,this.vy=0):this.grounded=!1),!this.grounded){if(this.vy-=18*t,n.y+=this.vy*t,this.vy>0){let o=e.ceilingAt(n.x,n.z,n.y+Wc-.3);n.y+Wc>o&&(n.y=o-Wc,this.vy=0)}n.y<=a&&(n.y=a,this.vy=0,this.grounded=!0,this.landed=!0)}this.inWater=e.inRiver(n.x,n.z)&&n.y<ne.water?1:0,n.y<-20&&this.teleport(-578,236)}tryClimbOut(){let t=this.pos;for(let e=0;e<Math.PI*2;e+=Math.PI/8)for(let n of[1.2,2,2.8]){let i=t.x+Math.sin(e)*n,r=t.z+Math.cos(e)*n;if(!this.col.inRiver(i,r))return t.x=i+Math.sin(e)*.6,t.z=r+Math.cos(e)*.6,t.y=this.col.groundAt(t.x,t.z,2),this.vy=0,this.grounded=!0,!0}return!1}animate(t,e){let n=this.char;n.root.position.copy(this.pos),this.inWater&&(n.root.position.y=this.pos.y),n.root.rotation.y=this.facing;let i=this.speed,r=Qt((i-Ya)/(gp-Ya),0,1),a=this.phase;this.phase+=t*(i>.1?ln(7.5,11,r)*Math.min(1,i/Ya)*.9:0),Math.floor(a/Math.PI)!==Math.floor(this.phase/Math.PI)&&this.grounded&&i>.3&&this.stepEvent++;let o=Qt(i/Ya,0,1)*ln(.55,.95,r),l=Math.sin(this.phase),c=!this.grounded;n.legL.g.rotation.x=c?-.6:l*o,n.legR.g.rotation.x=c?.3:-l*o,n.legL.low.rotation.x=c?.9:Math.max(0,-Math.cos(this.phase))*o*1.3,n.legR.low.rotation.x=c?.4:Math.max(0,Math.cos(this.phase))*o*1.3;let h=this.umbrella==="on"||this.umbrella==="auto"&&e>.15;n.umb.visible=h,n.armL.g.rotation.x=c?-2.4:-l*o*.9,n.armL.low.rotation.x=-.25-r*.9,h?(n.armR.g.rotation.x=-.9,n.armR.low.rotation.x=-.65,n.armR.g.rotation.z=.15):(n.armR.g.rotation.x=c?-2.4:l*o*.9,n.armR.low.rotation.x=-.25-r*.9,n.armR.g.rotation.z=0),n.umb.rotation.x=h?1.55:0,n.torso.rotation.x=r*.22,n.hips.position.y=.95+(i>.1?Math.abs(Math.cos(this.phase))*.05*o:Math.sin(performance.now()*.002)*.006),n.root.visible=!this.fp}updateCamera(t,e){let n=this.pos;if(this.fp){e.position.set(n.x,n.y+1.62+Math.sin(this.phase*2)*.03*Math.min(1,this.speed/3),n.z),e.rotation.set(this.pitch,this.yaw,0,"YXZ");return}let i=new U(n.x,n.y+1.55,n.z),r=Math.cos(this.yaw)*.35,a=-Math.sin(this.yaw)*.35;i.x+=r,i.z+=a;let o=Math.cos(this.pitch),l=new U(Math.sin(this.yaw)*o,-Math.sin(this.pitch),Math.cos(this.yaw)*o),c=this.col.ray(i.x,i.y,i.z,l.x,l.y,l.z,this.dist+.3)-.3;c=Math.max(.4,c),this.camDist=c<this.camDist?c:ln(this.camDist,c,1-Math.exp(-4*t)),e.position.copy(i).addScaledVector(l,this.camDist),e.rotation.set(this.pitch,this.yaw,0,"YXZ"),this.char.root.visible=this.camDist>.7}},Xc=class{constructor(t){this.keys=new Set,this.justPressed=new Set,this.lookX=0,this.lookY=0,this.zoom=0,this.sens=.0022,this.invertY=!1,this.locked=!1,this.enabled=!0,this.gpRun=!1,this.gpMove={x:0,y:0},addEventListener("keydown",e=>{this.enabled&&(this.keys.has(e.code)||this.justPressed.add(e.code),this.keys.add(e.code),["Space","ArrowUp","ArrowDown","Tab"].includes(e.code)&&e.preventDefault())}),addEventListener("keyup",e=>this.keys.delete(e.code)),addEventListener("blur",()=>this.keys.clear()),t.addEventListener("mousedown",()=>{this.enabled&&!this.locked&&t.requestPointerLock&&t.requestPointerLock()}),document.addEventListener("pointerlockchange",()=>{this.locked=document.pointerLockElement===t}),addEventListener("mousemove",e=>{this.locked&&(this.lookX+=e.movementX,this.lookY+=e.movementY)}),addEventListener("wheel",e=>{this.enabled&&(this.zoom+=e.deltaY)},{passive:!0})}down(t){return this.keys.has(t)}pressed(t){return this.justPressed.has(t)}endFrame(){this.justPressed.clear()}consumeLook(){let t={x:this.lookX,y:this.lookY};return this.lookX=0,this.lookY=0,t}consumeZoom(){let t=this.zoom;return this.zoom=0,t}moveVec(){let t=0,e=0;this.enabled&&((this.down("KeyW")||this.down("ArrowUp"))&&(e+=1),(this.down("KeyS")||this.down("ArrowDown"))&&(e-=1),(this.down("KeyD")||this.down("ArrowRight"))&&(t+=1),(this.down("KeyA")||this.down("ArrowLeft"))&&(t-=1),t+=this.gpMove.x,e+=this.gpMove.y);let n=Math.min(1,Math.hypot(t,e));return{x:t,y:e,len:n}}pollGamepad(t){let e=navigator.getGamepads?navigator.getGamepads():[],n=e&&[...e].find(a=>a);if(!n){this.gpMove.x=this.gpMove.y=0,this.gpRun=!1;return}let i=a=>Math.abs(a)<.15?0:a;this.gpMove.x=i(n.axes[0]),this.gpMove.y=-i(n.axes[1]),this.lookX+=i(n.axes[2])*900*t,this.lookY+=i(n.axes[3])*600*t,this.gpRun=n.buttons[10]&&n.buttons[10].pressed||n.buttons[7]&&n.buttons[7].value>.4;let r=(a,o)=>{let l=n.buttons[a],c=this["_gp"+a];this["_gp"+a]=l&&l.pressed,l&&l.pressed&&!c&&this.justPressed.add(o)};r(0,"Space"),r(3,"KeyV"),r(9,"Escape"),r(8,"KeyM")}};function Vf(s,t){let e=s.scramble?90:60,n=(t+s.phase)%e,i={x:"r",z:"r",pedX:!1,pedZ:!1,scramble:!1,flash:!1,p:n};return n<24?i.x="g":n<27?i.x="y":n>=30&&n<54?i.z="g":n>=54&&n<57&&(i.z="y"),s.scramble?(i.scramble=n>=60&&n<84,i.pedX=i.pedZ=i.scramble,i.flash=n>=80&&n<84):(i.pedX=n>=30&&n<52,i.pedZ=n<22,i.flash=n>=18&&n<22||n>=48&&n<52),i}var Yc=class{constructor(t,e=600){let n=new jr(.17,12),i=new Di({color:16777215,toneMapped:!1});this.mesh=new or(n,i,e),this.mesh.instanceColor=new ss(new Float32Array(e*3),3),this.mesh.frustumCulled=!1,this.mesh.count=0,this.mesh.layers.enable(1),t.add(this.mesh);let r=new Oi(.3,.26);this.ped=new or(r,new Di({color:16777215,toneMapped:!1}),e),this.ped.instanceColor=new ss(new Float32Array(e*3),3),this.ped.frustumCulled=!1,this.ped.count=0,t.add(this.ped),this.max=e,this.m4=new de,this.q=new Kn,this.v=new U,this.s=new U(1,1,1),this.Y=new U(0,1,0),this.cG=new ft(.1,2.6,1.6),this.cY=new ft(3,1.9,.1),this.cR=new ft(3.2,.12,.08)}update(t,e,n){let i=0,r=0;for(let a of t){if(Math.abs(a.x-n.x)>180||Math.abs(a.z-n.z)>180)continue;let o=Vf(a.node,e),l=Math.cos(a.yaw),c=Math.sin(a.yaw);if(this.q.setFromAxisAngle(this.Y,a.yaw),a.kind==="car"&&i<this.max){let h=a.axis==="x"?o.x:o.z,f=h==="g"?-.65:h==="y"?0:.65,u=h==="g"?this.cG:h==="y"?this.cY:this.cR;this.v.set(a.x+f*l+.02*c,a.y,a.z-f*c+.02*l),this.m4.compose(this.v,this.q,this.s),this.mesh.setMatrixAt(i,this.m4),this.mesh.setColorAt(i,u),i++}else if(a.kind==="ped"&&r<this.max){let h=a.axis==="z"?o.pedX:o.pedZ,f=o.flash&&Math.floor(e*3)%2===0,u=h?.2:.6,d=h?f?new ft(0,0,0):this.cG:this.cR;this.v.set(a.x+.36*c,a.y+u,a.z+.36*l),this.m4.compose(this.v,this.q,this.s),this.ped.setMatrixAt(r,this.m4),this.ped.setColorAt(r,d),r++}}this.mesh.count=i,this.ped.count=r,this.mesh.instanceMatrix.needsUpdate=!0,this.ped.instanceMatrix.needsUpdate=!0,this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0),this.ped.instanceColor&&(this.ped.instanceColor.needsUpdate=!0)}};var we=s=>document.getElementById(s),Xf=-1260,Yf=-1260,wv=2320,Tv=2520,Ie=.8,Ev={towers:"#2b3550",office:"#2c3346",neon:"#3a2a44",entertainment:"#44283c",upscale:"#3a3546",mixed:"#2e3040",residential:"#2a2e36",oldtown:"#3a3028",harbor:"#26313a",park:"#1f3a2a"},qc=class{constructor(t){this.g=t,this.mapCanvas=document.createElement("canvas"),this.lastDistrict=null,this.toastT=0,this.open=null,this.mini=we("minimap"),this.miniCtx=this.mini.getContext("2d"),this.big=we("mapcanvas"),this.bigCtx=this.big.getContext("2d"),this.mapView={x:-300,z:0,zoom:.45},this.wire()}renderMap(t){let e=this.mapCanvas;e.width=Math.round(wv*Ie),e.height=Math.round(Tv*Ie);let n=e.getContext("2d"),i=o=>(o-Xf)*Ie,r=o=>(o-Yf)*Ie;n.fillStyle="#0b1220",n.fillRect(0,0,e.width,e.height),n.fillStyle="#151a24",n.fillRect(i(ae.x0-40),r(ae.z0-40),(ae.coastX-ae.x0+40)*Ie,(ae.z1-ae.z0+80)*Ie),n.fillStyle="#0d2236",n.fillRect(i(ae.coastX),0,e.width,e.height),n.fillStyle="#3a4152";for(let o of t.roads)n.fillRect(i(o.x0),r(o.z0),(o.x1-o.x0)*Ie,(o.z1-o.z0)*Ie);for(let o of t.blocks)n.fillStyle=o.type==="park"||o.type==="pocketpark"?"#1d4430":o.type==="temple"?"#3a3326":Ev[o.dtype]||"#2a2e36",n.fillRect(i(o.x0),r(o.z0),(o.x1-o.x0)*Ie,(o.z1-o.z0)*Ie);for(let o of t.buildings)for(let l of o.shells){let c=l.y1,h=Math.min(1,c/120);n.fillStyle=`rgb(${70+h*60},${78+h*60},${96+h*70})`,n.fillRect(i(l.x0),r(l.z0),Math.max(1,(l.x1-l.x0)*Ie),Math.max(1,(l.z1-l.z0)*Ie))}n.fillStyle="#c8a24a";for(let o of t.roads)o.kind==="arterial"&&(o.axis==="x"?n.fillRect(i(o.x0),r(o.c)-1.5,(o.x1-o.x0)*Ie,3):n.fillRect(i(o.c)-1.5,r(o.z0),3,(o.z1-o.z0)*Ie));n.strokeStyle="#2a6a9a",n.lineWidth=18*Ie,n.lineJoin="round",n.lineCap="round",n.beginPath(),t.river.pts.forEach((o,l)=>l?n.lineTo(i(o[0]),r(o[1])):n.moveTo(i(o[0]),r(o[1]))),n.stroke(),n.strokeStyle="#6abf3a",n.lineWidth=4,n.beginPath(),t.rail.pts.forEach((o,l)=>l?n.lineTo(i(o[0]),r(o[1])):n.moveTo(i(o[0]),r(o[1]))),n.closePath(),n.stroke(),n.font='bold 22px "Hiragino Sans", "Noto Sans JP", sans-serif',n.textAlign="center";for(let o of t.stations)n.fillStyle="#fff",n.strokeStyle="#6abf3a",n.lineWidth=4,n.beginPath(),n.arc(i(o.x),r(o.z),9,0,Math.PI*2),n.fill(),n.stroke(),n.fillStyle="#b8f0a0",n.fillText(o.jp+"\u99C5",i(o.x),r(o.z)-16);for(let o of t.districts)n.fillStyle="rgba(255,255,255,0.85)",n.font='bold 30px "Hiragino Sans", "Noto Sans JP", sans-serif',n.fillText(o.jp,i(o.x),r(o.z)),n.fillStyle="rgba(255,190,220,0.8)",n.font='600 16px -apple-system, "Helvetica Neue", sans-serif',n.fillText(o.name.toUpperCase(),i(o.x),r(o.z)+22);let a=(o,l,c,h)=>{n.fillStyle=h,n.beginPath(),n.arc(i(o),r(l),7,0,Math.PI*2),n.fill(),n.font="600 15px -apple-system, sans-serif",n.fillStyle=h,n.fillText(c,i(o),r(l)+24)};for(let o of t.specials){let l=o.block,c=(l.x0+l.x1)/2,h=(l.z0+l.z1)/2;o.kind==="yoyogi"&&a(c,l.z0+80,"\u26E9 Shrine","#ffb070"),o.kind==="shiba"&&a(l.x1-124,l.z0+144,"\u{1F5FC} Tower","#ff7040"),o.kind==="asakusa"&&a(c+12,h,"\u534D Temple","#ffb070")}a(-600,220,"Scramble","#ff6ab8"),this.mapImg=e}drawMini(t,e,n){let i=this.mini,r=this.miniCtx,a=i.width,o=i.height;r.save(),r.clearRect(0,0,a,o),r.beginPath(),r.arc(a/2,o/2,a/2-2,0,Math.PI*2),r.clip(),r.fillStyle="#0b1220",r.fillRect(0,0,a,o),r.translate(a/2,o/2),r.rotate(n);let l=1.6;r.scale(l,l),r.drawImage(this.mapImg,-(t-Xf)*Ie,-(e-Yf)*Ie),r.restore(),r.save(),r.translate(a/2,o/2),r.rotate(n-this.g.player.facing+Math.PI),r.fillStyle="#ff4fa0",r.strokeStyle="#fff",r.lineWidth=2,r.beginPath(),r.moveTo(0,-9),r.lineTo(6,7),r.lineTo(0,3),r.lineTo(-6,7),r.closePath(),r.fill(),r.stroke(),r.restore(),r.save(),r.translate(a/2,o/2),r.rotate(n),r.fillStyle="#fff",r.font="bold 13px -apple-system, sans-serif",r.textAlign="center",r.fillText("N",0,-o/2+16),r.restore(),r.strokeStyle="rgba(255,255,255,0.35)",r.lineWidth=2,r.beginPath(),r.arc(a/2,o/2,a/2-2,0,Math.PI*2),r.stroke()}drawBig(){let t=this.big,e=t.getBoundingClientRect(),n=Math.min(2,window.devicePixelRatio||1);t.width!==Math.round(e.width*n)&&(t.width=Math.round(e.width*n),t.height=Math.round(e.height*n));let i=this.bigCtx,r=this.mapView;i.setTransform(1,0,0,1,0,0),i.fillStyle="#0b1220",i.fillRect(0,0,t.width,t.height);let a=r.zoom*n;i.setTransform(a,0,0,a,t.width/2-(r.x-Xf)*Ie*a,t.height/2-(r.z-Yf)*Ie*a),i.drawImage(this.mapImg,0,0);let o=this.g.player.pos;i.setTransform(1,0,0,1,0,0);let l=t.width/2+(o.x-r.x)*Ie*a,c=t.height/2+(o.z-r.z)*Ie*a;if(i.fillStyle="#ff4fa0",i.strokeStyle="#fff",i.lineWidth=3*n,i.beginPath(),i.arc(l,c,8*n,0,Math.PI*2),i.fill(),i.stroke(),this.hoverWorld){i.fillStyle="rgba(255,255,255,0.9)",i.font=`${13*n}px -apple-system, sans-serif`;let h=this.g.city.districtAt(this.hoverWorld.x,this.hoverWorld.z);i.fillText(`${h.jp}  ${h.name}  \u2014 click to travel`,this.hoverPx.x*n+14,this.hoverPx.y*n-10)}}screenToWorld(t,e){let n=this.big,i=n.getBoundingClientRect(),r=this.mapView,a=r.zoom;return{x:r.x+(t-i.width/2)/(Ie*a),z:r.z+(e-i.height/2)/(Ie*a)}}update(t){let e=this.g,n=e.player.pos;we("clock").textContent=e.tod.label();let i={clear:"\u2600\uFE0E Clear",cloudy:"\u2601\uFE0E Cloudy",rain:"\u2602 Rain",storm:"\u26C8 Storm",mist:"\u3030 Mist",drizzle:"\u2602 Drizzle"}[e.weather.state];we("weather").textContent=e.tod.night>.5&&e.weather.state==="clear"?"\u263E Clear":i;let r=e.city.districtAt(n.x,n.z);if(r!==this.lastDistrict){this.lastDistrict=r,we("dname-jp").textContent=r.jp,we("dname-en").textContent=r.name;let a=we("district");a.classList.remove("show"),a.offsetWidth,a.classList.add("show")}this.frame||(this.frame=0),this.frame++%2===0&&this.drawMini(n.x,n.z,e.player.yaw),this.open==="map"&&this.drawBig(),we("fps").textContent=e.fpsText||""}show(t){this.open=t;for(let n of["pause","map","settings","controls"])we(n).classList.toggle("open",n===t);let e=!!t;this.g.input.enabled=!e,e&&document.pointerLockElement&&document.exitPointerLock(),this.g.paused=t==="pause"||t==="settings"||t==="controls",t==="map"&&(this.mapView.x=this.g.player.pos.x,this.mapView.z=this.g.player.pos.z),t==="settings"&&this.syncSettings()}wire(){let t=this.g;addEventListener("keydown",a=>{if(t.started){if(a.code==="Escape")a.preventDefault(),this.show(this.open?null:"pause");else if(a.code==="KeyM")this.show(this.open==="map"?null:this.open?this.open:"map");else if(a.code==="KeyP"&&!this.open)document.body.classList.toggle("photo");else if(a.code==="KeyH"&&!this.open)we("help").classList.toggle("hidden");else if(a.code==="KeyT"&&!this.open)t.tod.hours=(t.tod.hours+1)%24;else if(a.code==="KeyR"&&!this.open){let o=dp,l=o.indexOf(t.weather.state);t.weather.set(o[(l+1)%o.length]),this.toast("Weather: "+t.weather.state)}}}),we("btn-resume").onclick=()=>this.show(null),we("btn-map").onclick=()=>this.show("map"),we("btn-settings").onclick=()=>this.show("settings"),we("btn-controls").onclick=()=>this.show("controls"),we("btn-update").onclick=()=>t.updater.check(!0);for(let a of document.querySelectorAll("[data-back]"))a.onclick=()=>this.show("pause");we("map-close").onclick=()=>this.show(null);let e=this.big,n=null;e.addEventListener("mousedown",a=>{n={x:a.clientX,y:a.clientY,vx:this.mapView.x,vz:this.mapView.z,moved:!1}}),addEventListener("mouseup",a=>{if(n&&!n.moved&&this.open==="map"&&a.target===e){let o=e.getBoundingClientRect(),l=this.screenToWorld(a.clientX-o.left,a.clientY-o.top);t.travel(l.x,l.z),this.show(null)}n=null}),e.addEventListener("mousemove",a=>{let o=e.getBoundingClientRect();if(this.hoverPx={x:a.clientX-o.left,y:a.clientY-o.top},this.hoverWorld=this.screenToWorld(this.hoverPx.x,this.hoverPx.y),n){let l=a.clientX-n.x,c=a.clientY-n.y;Math.abs(l)+Math.abs(c)>4&&(n.moved=!0),this.mapView.x=n.vx-l/(Ie*this.mapView.zoom),this.mapView.z=n.vz-c/(Ie*this.mapView.zoom)}}),e.addEventListener("wheel",a=>{a.preventDefault(),this.mapView.zoom=Math.max(.2,Math.min(3,this.mapView.zoom*Math.exp(-a.deltaY*.0015)))},{passive:!1});let i=t.settings,r=(a,o,l,c="range")=>{let h=we(a),f=we(a+"-v"),u=()=>{let d=c==="check"?h.checked:c==="select"?h.value:parseFloat(h.value);i[o]=d,f&&(f.textContent=c==="range"?Math.round(d*100)/100:""),l&&l(d),t.saveSettings()};h.addEventListener("input",u),h.addEventListener("change",u)};r("s-preset","preset",a=>t.applyPreset(a),"select"),r("s-scale","scale",()=>t.applySettings()),r("s-shadows","shadows",()=>t.applySettings(),"check"),r("s-refl","reflections",()=>t.applySettings(),"check"),r("s-bloom","bloom",()=>t.applySettings(),"check"),r("s-lights","lights",()=>t.applySettings()),r("s-fov","fov",()=>t.applySettings()),r("s-sens","sens",()=>t.applySettings()),r("s-invert","invertY",()=>t.applySettings(),"check"),r("s-volume","volume",()=>t.applySettings()),r("s-timespeed","timeSpeed",()=>t.applySettings()),r("s-draw","draw",()=>t.applySettings()),we("s-time").addEventListener("input",a=>{t.tod.hours=parseFloat(a.target.value)}),we("s-weather").addEventListener("change",a=>{let o=a.target.value;o==="auto"?t.weather.auto=!0:(t.weather.auto=!1,t.weather.set(o))}),we("s-fps").addEventListener("change",a=>{i.showFps=a.target.checked,we("fps").style.display=i.showFps?"block":"none",t.saveSettings()})}syncSettings(){let t=this.g.settings,e=(n,i,r="range")=>{let a=we(n);if(!a)return;r==="check"?a.checked=!!i:a.value=i;let o=we(n+"-v");o&&r==="range"&&(o.textContent=Math.round(i*100)/100)};e("s-preset",t.preset,"select"),e("s-scale",t.scale),e("s-shadows",t.shadows,"check"),e("s-refl",t.reflections,"check"),e("s-bloom",t.bloom,"check"),e("s-lights",t.lights),e("s-fov",t.fov),e("s-sens",t.sens),e("s-invert",t.invertY,"check"),e("s-volume",t.volume),e("s-timespeed",t.timeSpeed),e("s-draw",t.draw),e("s-time",this.g.tod.hours),we("s-weather").value=this.g.weather.auto?"auto":this.g.weather.state,we("s-fps").checked=!!t.showFps}toast(t){let e=we("toast");e.textContent=t,e.classList.remove("show"),e.offsetWidth,e.classList.add("show")}};var Av="6nmsb4mvzs-ui/tokyioghol",Rv=`https://raw.githubusercontent.com/${Av}/main/version.json`,Kc=class{constructor(t){this.hud=t,this.local=window.TOKYO_BUILD||{version:"dev",build:0},this.remote=null,this.dismissed=!1;let e=document.getElementById("version");e&&(e.textContent=`v${this.local.version} (build ${this.local.build})`),document.getElementById("upd-close").onclick=()=>{this.dismissed=!0,document.getElementById("update").classList.remove("show")}}start(){this.check(!1),setInterval(()=>this.check(!1),600*1e3)}async check(t){try{let e=await fetch(Rv+"?t="+Date.now(),{cache:"no-store"});if(!e.ok)throw new Error("HTTP "+e.status);let n=await e.json();this.remote=n,(n.build||0)>(this.local.build||0)?this.show(n):t&&this.hud.toast(`You're up to date \u2014 v${this.local.version}`)}catch{t&&this.hud.toast("Could not reach GitHub to check for updates")}}show(t){if(this.dismissed)return;let e=document.getElementById("update");document.getElementById("upd-title").textContent=`Update available: v${t.version}`;let n=document.getElementById("upd-notes");n.innerHTML="";for(let i of(t.notes||[]).slice(0,6)){let r=document.createElement("li");r.textContent=i,n.appendChild(r)}e.classList.add("show")}};var Zc=class{constructor(){this.ctx=null,this.volume=.8,this.lastStep=0,this.chirpT=0,this.crowT=8,this.bugT=0}start(){if(this.ctx){this.ctx.state==="suspended"&&this.ctx.resume();return}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e=this.ctx=new t;this.master=e.createGain(),this.master.gain.value=this.volume;let n=e.createDynamicsCompressor();this.master.connect(n),n.connect(e.destination);let i=e.sampleRate*2,r=e.createBuffer(1,i,e.sampleRate),a=r.getChannelData(0),o=0;for(let p=0;p<i;p++)a[p]=Math.random()*2-1;this.noise=r;let l=e.createBuffer(1,i,e.sampleRate),c=l.getChannelData(0);for(let p=0;p<i;p++)o=(o+.02*(Math.random()*2-1))/1.02,c[p]=o*3.5;this.brown=l;let h=(p,g,x)=>{let m=e.createBufferSource();m.buffer=p,m.loop=!0;let _=m;for(let y of g)_.connect(y),_=y;let v=e.createGain();return v.gain.value=x,_.connect(v),v.connect(this.master),m.start(),v},f=(p,g=.7)=>{let x=e.createBiquadFilter();return x.type="lowpass",x.frequency.value=p,x.Q.value=g,x},u=p=>{let g=e.createBiquadFilter();return g.type="highpass",g.frequency.value=p,g},d=(p,g)=>{let x=e.createBiquadFilter();return x.type="bandpass",x.frequency.value=p,x.Q.value=g,x};this.traffic=h(this.brown,[f(260)],0),this.hum=h(this.brown,[f(900),u(120)],0),this.rainG=h(this.noise,[u(700),f(7e3)],0),this.rainHeavy=h(this.brown,[f(1200)],0),this.wind=h(this.noise,[d(500,.6)],0),this.lp=f,this.bp=d,this.hp=u}setVolume(t){this.volume=t,this.master&&(this.master.gain.value=t)}burst(t,e,n,i,r="bandpass",a=0){let o=this.ctx,l=o.createBufferSource();l.buffer=this.noise;let c=o.createBiquadFilter();c.type=r,c.frequency.value=t,c.Q.value=e;let h=o.createGain(),f=o.currentTime+a;h.gain.setValueAtTime(0,f),h.gain.linearRampToValueAtTime(i,f+.005),h.gain.exponentialRampToValueAtTime(1e-4,f+n),l.connect(c),c.connect(h),h.connect(this.master),l.start(f,Math.random()*1.5),l.stop(f+n+.05)}tone(t,e,n,i,r="sine",a=0){let o=this.ctx,l=o.createOscillator();l.type=r;let c=o.createGain(),h=o.currentTime+a;l.frequency.setValueAtTime(t,h),l.frequency.exponentialRampToValueAtTime(e,h+n),c.gain.setValueAtTime(0,h),c.gain.linearRampToValueAtTime(i,h+.01),c.gain.exponentialRampToValueAtTime(1e-4,h+n),l.connect(c),c.connect(this.master),l.start(h),l.stop(h+n+.05)}update(t,e){if(!this.ctx||this.ctx.state!=="running")return;let n=this.ctx,i=n.currentTime,r=e.player.pos,a=(f,u)=>f.gain.setTargetAtTime(u,i,.4),o=e.city.districtAt(r.x,r.z),l=o.type==="park",c={neon:1,entertainment:.9,towers:.8,office:.8,mixed:.7,upscale:.7,harbor:.5,oldtown:.5,residential:.35,park:.15}[o.type]||.5;a(this.traffic,.07*c*(1-e.tod.night*.35)),a(this.hum,(l?.01:.035)*(1-e.tod.night*.4));let h=e.player.umbrellaOpen?1.25:1;if(a(this.rainG,e.weather.rain*.22*h),a(this.rainHeavy,Math.max(0,e.weather.rain-.5)*.25),a(this.wind,(l?.03:.012)+e.weather.overcast*.02+(r.y>20?.06:0)),e.player.stepEvent!==this.lastStep){this.lastStep=e.player.stepEvent;let f=e.weather.wet,u=e.player.speed>4;this.burst(900+Math.random()*500,1.2,.08,u?.22:.13,"bandpass"),f>.3&&this.burst(3500+Math.random()*1500,.8,.12,.08*f,"bandpass")}if(e.player.landed&&(e.player.landed=!1,this.burst(500,1,.15,.3,"lowpass")),this.chirpT-=t,this.chirpT<=0){let f=null,u=45;for(let d of e.city.chunkAt(r.x,r.z).nodes)if(d.signal){let p=Math.hypot(d.x-r.x,d.z-r.z);p<u&&(u=p,f=d)}if(f){let d=Vf(f,e.signalTime);if(d.pedX||d.pedZ){let g=(1-u/45)*.06;d.pedX&&!d.scramble?(this.tone(2900,2200,.09,g,"sine"),this.tone(2900,2200,.09,g,"sine",.13)):this.tone(1800,3200,.12,g,"sine"),this.chirpT=d.flash?.35:.9}else this.chirpT=.5}else this.chirpT=1}if(this.crowT-=t,this.crowT<=0&&(this.crowT=6+Math.random()*18,e.tod.night<.3&&e.weather.rain<.2)){let f=.05+Math.random()*.04;for(let u=0;u<2+(Math.random()*2|0);u++)this.tone(620,420,.28,f,"sawtooth",u*.42),this.burst(900,3,.25,f*.6,"bandpass",u*.42)}if(e.tod.night>.6&&e.weather.rain<.1&&(this.bugT-=t,this.bugT<=0)){this.bugT=.18+Math.random()*.3;let f=l?1:.25;this.tone(4200+Math.random()*600,4100,.05,.012*f,"sine")}e.weather.thunderAt!==void 0&&(e.weather.thunderAt-=t,e.weather.thunderAt<=0&&(e.weather.thunderAt=void 0,this.burst(90,.5,3.5,.7,"lowpass"),this.burst(160,.5,2,.4,"lowpass",.2)))}};var wi=s=>document.getElementById(s),Cv=(s,t,e)=>Math.max(t,Math.min(e,s)),qf={low:{scale:.6,shadows:!1,reflections:!1,bloom:!0,lights:4,draw:170},medium:{scale:.75,shadows:!0,reflections:!0,bloom:!0,lights:6,draw:210},high:{scale:.85,shadows:!0,reflections:!0,bloom:!0,lights:10,draw:240},ultra:{scale:1,shadows:!0,reflections:!0,bloom:!0,lights:12,draw:290}},Iv={preset:"high",...qf.high,fov:62,sens:1,invertY:!1,volume:.8,timeSpeed:1,showFps:!1},Kf=class{constructor(){this.paused=!1,this.started=!1,this.settings={...Iv,...this.loadJSON("tokyo.settings",{})}}loadJSON(t,e){try{return JSON.parse(localStorage.getItem(t))||e}catch{return e}}saveSettings(){try{localStorage.setItem("tokyo.settings",JSON.stringify(this.settings))}catch{}}progress(t,e){return wi("load-bar").style.width=Math.round(t*100)+"%",e&&(wi("load-text").textContent=e),new Promise(n=>requestAnimationFrame(()=>setTimeout(n,0)))}async init(){let t=(h,f,u)=>d=>this.progress(h+(f-h)*d,u);await this.progress(.01,"Waking up the city\u2026");let e=wi("game");this.rnd=new Gc(e);let n=this.rnd.r;if(!n.capabilities.isWebGL2)throw new Error("WebGL 2 is required");this.scene=new rr,this.scene.fog=new Vr(1053728,.0015),this.camera=new rn(this.settings.fov,innerWidth/innerHeight,.3,5600),this.camera.layers.enable(1),await this.progress(.03,"Painting textures\u2026");let i=await td(n,t(.03,.18,"Painting textures\u2026"));Ot.uAlbedoArr.value=i.albedo,Ot.uEmissiveArr.value=i.emissive,await this.progress(.18,"Writing signs\u2026");let r=await nd(n,t(.18,.3,"Writing signs\u2026"));this.atlas=r.texture,this.decals=sd(n),await this.progress(.3,"Planning streets\u2026"),this.city=tp(1337);let a=this.city.river.field,o=new zi(a.tex,a.TW,a.TH,mr,yn);o.magFilter=He,o.minFilter=He,o.needsUpdate=!0,Ot.uRiverSdf.value=o,Ot.uRiverRect.value.set(a.x0,a.z0,a.w,a.h),await this.progress(.36,"Raising buildings\u2026"),this.collision=new Ac(this.city),this.world=new Lc(this.city,this.scene,this.collision,this.atlas,this.decals),await this.world.buildStatic(t(.36,.86,"Raising buildings\u2026")),await this.progress(.87,"Filling the river\u2026"),this.water=fp(this.city,this.scene),this.screens=up(this.city,this.scene,this.atlas),this.sky=new Wa(this.scene),this.tod=new Dc,this.lighting=new zc(this.scene),this.weather=new Oc(this.scene),this.input=new Xc(e),this.player=new Vc(this.scene,this.collision,this.input),this.signals=new Yc(this.scene),await this.progress(.9,"Switching on the signals\u2026"),this.signalTime=0,this.rnd.init(this.scene,this.camera),this.hud=new qc(this),this.hud.renderMap(this.city),this.updater=new Kc(this.hud),this.audio=new Zc,this.pmrem=new xr(n),this.envScene=new rr,this.envSky=new Wa(this.envScene),this.envSky.mesh.material=this.sky.mesh.material;let l=this.loadJSON("tokyo.state",null);l&&isFinite(l.x)?(this.player.teleport(l.x,l.z),this.tod.hours=l.hours,l.weather&&this.weather.set(l.weather,!0)):(this.player.teleport(-592,228),this.player.yaw=Math.PI*.25,this.player.pitch=-.22,this.player.dist=6),this.applySettings(),await this.progress(.93,"Lighting lanterns\u2026"),this.world.loadAround(this.player.pos.x,this.player.pos.z),this.player.teleport(this.player.pos.x,this.player.pos.z),this.tick(.016,!0),n.compile(this.scene,this.camera),await this.progress(1,"Ready"),addEventListener("resize",()=>this.rnd.resize()),this.updater.start(),wi("loading").classList.add("done"),wi("start").classList.add("open");let c=()=>{wi("start").classList.remove("open"),this.started=!0,this.audio.start(),this.audio.setVolume(this.settings.volume),e.requestPointerLock&&e.requestPointerLock()};wi("start").addEventListener("click",c,{once:!0}),setInterval(()=>this.saveState(),8e3),addEventListener("beforeunload",()=>this.saveState()),this.last=performance.now(),this.fpsAcc=0,this.fpsN=0,this.slowT=0,this.lightT=0,this.envT=99,requestAnimationFrame(h=>this.loop(h))}saveState(){if(this.player)try{localStorage.setItem("tokyo.state",JSON.stringify({x:this.player.pos.x,z:this.player.pos.z,hours:this.tod.hours,weather:this.weather.state}))}catch{}}applyPreset(t){qf[t]&&Object.assign(this.settings,qf[t]),this.settings.preset=t,this.applySettings(),this.hud&&this.hud.syncSettings()}applySettings(){let t=this.settings,e=this.rnd.quality,n=e.scale!==t.scale;e.scale=t.scale,e.shadows=t.shadows,e.reflections=t.reflections,e.bloom=t.bloom,e.lights=Math.round(t.lights),e.reflScale=t.preset==="ultra"?.6:t.preset==="high"?.5:.35,this.lighting.shadowsEnabled=t.shadows,n&&this.rnd.resize(),this.camera.fov=t.fov,this.camera.updateProjectionMatrix(),this.input.sens=.0022*t.sens,this.input.invertY=t.invertY,this.world.nearRadius=t.draw,Ot.uFadeFar.value=t.draw,this.world.closeRadius=Math.round(Cv(t.draw*.46,80,135)),Ot.uFadeClose.value=this.world.closeRadius,this.tod.speed=1/60*t.timeSpeed,this.audio&&this.audio.setVolume(t.volume),wi("fps").style.display=t.showFps?"block":"none"}travel(t,e){let n=null,i=1/0;for(let r of this.city.nodes){let a=(r.x-t)**2+(r.z-e)**2;a<i&&(i=a,n=r)}n&&(t=n.x+n.wx/2+2.5,e=n.z+n.wz/2+2.5),hn(this.city,t,e)<12&&(e-=20),this.world.loadAround(t,e),this.player.teleport(t,e),this.hud.toast(this.city.districtAt(t,e).jp+" \u2014 "+this.city.districtAt(t,e).name)}tick(t,e=!1){Ot.uTime.value+=t;let n=this.settings;if(!this.paused||e){this.tod.update(t);let r=Math.max(0,1-hn(this.city,this.player.pos.x,this.player.pos.z)/60);this.weather.update(t,this.camera,this.tod,r,this.rnd.r.getPixelRatio()),this.player.update(t,this.camera,this.weather.rain),this.player.umbrellaOpen=this.player.char.umb.visible,this.signalTime+=t}this.world.update(this.camera.position.x,this.camera.position.z,e?1e9:4),this.lighting.update(this.tod,this.weather,this.sky,this.scene,this.player.pos,this.rnd.r),this.weather.flash>0&&(this.lighting.hemi.intensity+=this.weather.flash*3,Ot.uNight.value*=1-this.weather.flash*.5);let i=this.water.mat.uniforms;i.uSunDirW.value.copy(this.tod.sunDir.y>0?this.tod.sunDir:this.tod.moonDir),i.uSunColW.value.copy(this.lighting.sun.color).multiplyScalar(this.lighting.sun.intensity*.5),i.uSkyCol.value.copy(this.lighting.fogColor),this.sky.follow(this.camera),this.lightT-=t,(this.lightT<=0||e)&&(this.lightT=.15,this.rnd.updateLights(this.world.activeLights(),this.camera,Ot.uNight.value,Ot.uLamps.value)),this.signals.update(this.world.signals,this.signalTime,this.camera.position),this.envT+=t,(this.envT>4||e)&&(this.envT=0,this.envSky.mesh.position.set(0,0,0),this.envRT&&this.envRT.dispose(),this.envRT=this.pmrem.fromScene(this.envScene,.02,1,6e3),this.scene.environment=this.envRT.texture,this.scene.environmentIntensity=.6),this.camera.updateMatrixWorld(),this.rnd.renderReflection(this.world),this.rnd.render(t),this.hud.update(t),this.audio&&this.audio.update(t,this)}loop(t){requestAnimationFrame(n=>this.loop(n));let e=Math.min(.05,Math.max(.001,(t-this.last)/1e3));if(this.last=t,this.input.pollGamepad(e),this.tick(e),this.input.endFrame(),this.fpsAcc+=e,this.fpsN++,this.fpsAcc>1){let n=this.fpsN/this.fpsAcc;if(this.fpsText=Math.round(n)+" fps",this.fpsAcc=0,this.fpsN=0,this.started&&!this.paused&&n<26?this.slowT++:this.slowT=0,this.slowT>=6&&!this.settings.manual){let i=["ultra","high","medium","low"],r=i.indexOf(this.settings.preset);r>=0&&r<i.length-1&&(this.applyPreset(i[r+1]),this.saveSettings(),this.hud.toast("Graphics lowered to "+i[r+1]+" for smoother play")),this.slowT=0}}}},xp=new Kf;window.game=xp;xp.init().catch(s=>{console.error(s),wi("load-text").textContent="Something went wrong: "+(s&&s.message?s.message:s),wi("loading").classList.add("error")});})();
