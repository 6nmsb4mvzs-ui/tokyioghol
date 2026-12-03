(()=>{var au=0,sh=1,ou=2;var jr=1,Ho=2,Qs=3,Zn=0,on=1,un=2,Ii=0,tr=1,Pi=2,rh=3,ah=4,lu=5;var xs=100,cu=101,hu=102,fu=103,uu=104,du=200,pu=201,mu=202,gu=203,oh=204,lh=205,xu=206,_u=207,vu=208,yu=209,Mu=210,Su=211,bu=212,wu=213,Eu=214,lo=0,co=1,ho=2,Hs=3,fo=4,uo=5,po=6,mo=7,ch=0,Tu=1,Au=2,li=0,Qr=1,ta=2,ea=3,_s=4,na=5,ia=6,sa=7;var hh=300,vs=301,er=302,Vo=303,Wo=304,ps=1e3,ni=1001,go=1002,tn=1003,Ru=1004;var ra=1005;var Oe=1006,Xo=1007;var wn=1008;var dn=1009,fh=1010,uh=1011,nr=1012,qo=1013,Kn=1014,Gn=1015,Ge=1016,Yo=1017,Zo=1018,ys=1020,dh=35902,ph=35899,mh=1021,gh=1022,Jn=1023,wi=1026,Li=1027,ir=1028,Ko=1029,es=1030,Jo=1031;var $o=1033,aa=33776,oa=33777,la=33778,ca=33779,jo=35840,Qo=35841,tl=35842,el=35843,nl=36196,il=37492,sl=37496,rl=37488,al=37489,ha=37490,ol=37491,ll=37808,cl=37809,hl=37810,fl=37811,ul=37812,dl=37813,pl=37814,ml=37815,gl=37816,xl=37817,_l=37818,vl=37819,yl=37820,Ml=37821,Sl=36492,bl=36494,wl=36495,El=36283,Tl=36284,fa=36285,Al=36286;var Cr=2300,xo=2301,ao=2302,Kc=2303,Jc=2400,$c=2401,jc=2402;var Cu=3200;var Rl=0,Iu=1,Di="",ke="srgb",Ir="srgb-linear",Pr="linear",ce="srgb";var oo=7680;var Pu=519,Lu=512,Du=513,Nu=514,xh=515,Fu=516,Ou=517,_h=518,vh=519,Uu=35044;var yh="300 es",Bn=2e3,Vs=2001;function M0(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function S0(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Lr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function zu(){let s=Lr("canvas");return s.style.display="block",s}var Cf={},Ws=null;function Mh(...s){let t="THREE."+s.shift();Ws?Ws("log",t,...s):console.log(t,...s)}function Bu(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Ft(...s){s=Bu(s);let t="THREE."+s.shift();if(Ws)Ws("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function kt(...s){s=Bu(s);let t="THREE."+s.shift();if(Ws)Ws("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Rr(...s){let t=s.join(" ");t in Cf||(Cf[t]=!0,Ft(...s))}function ku(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Gu={[lo]:lo,[ho]:po,[fo]:fo,[Hs]:uo,[co]:co,[po]:ho,[mo]:mo,[uo]:Hs},ii=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},hn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Tc=Math.PI/180,_o=180/Math.PI;function ua(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(hn[s&255]+hn[s>>8&255]+hn[s>>16&255]+hn[s>>24&255]+"-"+hn[t&255]+hn[t>>8&255]+"-"+hn[t>>16&15|64]+hn[t>>24&255]+"-"+hn[e&63|128]+hn[e>>8&255]+"-"+hn[e>>16&255]+hn[e>>24&255]+hn[n&255]+hn[n>>8&255]+hn[n>>16&255]+hn[n>>24&255]).toLowerCase()}function se(s,t,e){return Math.max(t,Math.min(e,s))}function b0(s,t){return(s%t+t)%t}function Ac(s,t,e){return(1-e)*s+e*t}function Hu(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Sh(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function w0(s,t){if(t.constructor===Float32Array)return s;let e=Sh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function E0(s,t){if(t.constructor===Float32Array)return s;let e=Sh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var Ah=class Ah{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(se(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(se(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Ah.prototype.isVector2=!0;var Lt=Ah,kn=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],f=n[i+2],h=n[i+3],u=r[a+0],d=r[a+1],p=r[a+2],x=r[a+3];if(h!==x||l!==u||c!==d||f!==p){let g=l*u+c*d+f*p+h*x;g<0&&(u=-u,d=-d,p=-p,x=-x,g=-g);let m=1-o;if(g<.9995){let _=Math.acos(g),v=Math.sin(_);m=Math.sin(m*_)/v,o=Math.sin(o*_)/v,l=l*m+u*o,c=c*m+d*o,f=f*m+p*o,h=h*m+x*o}else{l=l*m+u*o,c=c*m+d*o,f=f*m+p*o,h=h*m+x*o;let _=1/Math.sqrt(l*l+c*c+f*f+h*h);l*=_,c*=_,f*=_,h*=_}}t[e]=l,t[e+1]=c,t[e+2]=f,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],f=n[i+3],h=r[a],u=r[a+1],d=r[a+2],p=r[a+3];return t[e]=o*p+f*h+l*d-c*u,t[e+1]=l*p+f*u+c*h-o*d,t[e+2]=c*p+f*d+o*u-l*h,t[e+3]=f*p-o*h-l*u-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),f=o(i/2),h=o(r/2),u=l(n/2),d=l(i/2),p=l(r/2);switch(a){case"XYZ":this._x=u*f*h+c*d*p,this._y=c*d*h-u*f*p,this._z=c*f*p+u*d*h,this._w=c*f*h-u*d*p;break;case"YXZ":this._x=u*f*h+c*d*p,this._y=c*d*h-u*f*p,this._z=c*f*p-u*d*h,this._w=c*f*h+u*d*p;break;case"ZXY":this._x=u*f*h-c*d*p,this._y=c*d*h+u*f*p,this._z=c*f*p+u*d*h,this._w=c*f*h-u*d*p;break;case"ZYX":this._x=u*f*h-c*d*p,this._y=c*d*h+u*f*p,this._z=c*f*p-u*d*h,this._w=c*f*h+u*d*p;break;case"YZX":this._x=u*f*h+c*d*p,this._y=c*d*h+u*f*p,this._z=c*f*p-u*d*h,this._w=c*f*h-u*d*p;break;case"XZY":this._x=u*f*h-c*d*p,this._y=c*d*h-u*f*p,this._z=c*f*p+u*d*h,this._w=c*f*h+u*d*p;break;default:Ft("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],f=e[6],h=e[10],u=n+o+h;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(f-l)*d,this._y=(r-c)*d,this._z=(a-i)*d}else if(n>o&&n>h){let d=2*Math.sqrt(1+n-o-h);this._w=(f-l)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(r+c)/d}else if(o>h){let d=2*Math.sqrt(1+o-n-h);this._w=(r-c)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(l+f)/d}else{let d=2*Math.sqrt(1+h-n-o);this._w=(a-i)/d,this._x=(r+c)/d,this._y=(l+f)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(se(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,f=e._w;return this._x=n*f+a*o+i*c-r*l,this._y=i*f+a*l+r*o-n*c,this._z=r*f+a*c+n*l-i*o,this._w=a*f-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),f=Math.sin(c);l=Math.sin(l*c)/f,e=Math.sin(e*c)/f,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Rh=class Rh{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(If.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(If.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),f=2*(o*e-r*i),h=2*(r*n-a*e);return this.x=e+l*c+a*h-o*f,this.y=n+l*f+o*c-r*h,this.z=i+l*h+r*f-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this.z=se(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this.z=se(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(se(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Rc.copy(this).projectOnVector(t),this.sub(Rc)}reflect(t){return this.sub(Rc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(se(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Rh.prototype.isVector3=!0;var U=Rh,Rc=new U,If=new kn,Ch=class Ch{constructor(t,e,n,i,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){let f=this.elements;return f[0]=t,f[1]=i,f[2]=o,f[3]=e,f[4]=r,f[5]=l,f[6]=n,f[7]=a,f[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],f=n[4],h=n[7],u=n[2],d=n[5],p=n[8],x=i[0],g=i[3],m=i[6],_=i[1],v=i[4],y=i[7],S=i[2],w=i[5],M=i[8];return r[0]=a*x+o*_+l*S,r[3]=a*g+o*v+l*w,r[6]=a*m+o*y+l*M,r[1]=c*x+f*_+h*S,r[4]=c*g+f*v+h*w,r[7]=c*m+f*y+h*M,r[2]=u*x+d*_+p*S,r[5]=u*g+d*v+p*w,r[8]=u*m+d*y+p*M,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],f=t[8];return e*a*f-e*o*c-n*r*f+n*o*l+i*r*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],f=t[8],h=f*a-o*c,u=o*l-f*r,d=c*r-a*l,p=e*h+n*u+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=h*x,t[1]=(i*c-f*n)*x,t[2]=(o*n-i*a)*x,t[3]=u*x,t[4]=(f*e-i*l)*x,t[5]=(i*r-o*e)*x,t[6]=d*x,t[7]=(n*l-c*e)*x,t[8]=(a*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Rr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Cc.makeScale(t,e)),this}rotate(t){return Rr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Cc.makeRotation(-t)),this}translate(t,e){return Rr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Cc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Ch.prototype.isMatrix3=!0;var Gt=Ch,Cc=new Gt,Pf=new Gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Lf=new Gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function T0(){let s={enabled:!0,workingColorSpace:Ir,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ce&&(i.r=bi(i.r),i.g=bi(i.g),i.b=bi(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ce&&(i.r=Gs(i.r),i.g=Gs(i.g),i.b=Gs(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Di?Pr:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Ir]:{primaries:t,whitePoint:n,transfer:Pr,toXYZ:Pf,fromXYZ:Lf,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:ke},outputColorSpaceConfig:{drawingBufferColorSpace:ke}},[ke]:{primaries:t,whitePoint:n,transfer:ce,toXYZ:Pf,fromXYZ:Lf,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:ke}}}),s}var Jt=T0();function bi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Gs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var As,vo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{As===void 0&&(As=Lr("canvas")),As.width=t.width,As.height=t.height;let i=As.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=As}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Lr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=bi(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(bi(e[n]/255)*255):e[n]=bi(e[n]);return{data:e,width:t.width,height:t.height}}else return Ft("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},A0=0,Xs=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:A0++}),this.uuid=ua(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(Ic(i[a].image)):r.push(Ic(i[a]))}else r=Ic(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function Ic(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?vo.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Ft("Texture: Unable to serialize Texture."),{})}var R0=0,Pc=new U,xn=class s extends ii{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=ni,i=ni,r=Oe,a=wn,o=Jn,l=dn,c=s.DEFAULT_ANISOTROPY,f=Di){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:R0++}),this.uuid=ua(),this.name="",this.source=new Xs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Lt(0,0),this.repeat=new Lt(1,1),this.center=new Lt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Pc).x}get height(){return this.source.getSize(Pc).y}get depth(){return this.source.getSize(Pc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ft(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ft(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==hh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ps:t.x=t.x-Math.floor(t.x);break;case ni:t.x=t.x<0?0:1;break;case go:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ps:t.y=t.y-Math.floor(t.y);break;case ni:t.y=t.y<0?0:1;break;case go:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};xn.DEFAULT_IMAGE=null;xn.DEFAULT_MAPPING=hh;xn.DEFAULT_ANISOTROPY=1;var Ih=class Ih{constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],f=l[4],h=l[8],u=l[1],d=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(f-u)<.01&&Math.abs(h-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(f+u)<.1&&Math.abs(h+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(c+1)/2,y=(d+1)/2,S=(m+1)/2,w=(f+u)/4,M=(h+x)/4,b=(p+g)/4;return v>y&&v>S?v<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(v),i=w/n,r=M/n):y>S?y<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(y),n=w/i,r=b/i):S<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(S),n=M/r,i=b/r),this.set(n,i,r,e),this}let _=Math.sqrt((g-p)*(g-p)+(h-x)*(h-x)+(u-f)*(u-f));return Math.abs(_)<.001&&(_=1),this.x=(g-p)/_,this.y=(h-x)/_,this.z=(u-f)/_,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this.z=se(this.z,t.z,e.z),this.w=se(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this.z=se(this.z,t,e),this.w=se(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(se(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Ih.prototype.isVector4=!0;var de=Ih,yo=class extends ii{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Oe,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new de(0,0,t,e),this.scissorTest=!1,this.viewport=new de(0,0,t,e),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new xn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Oe,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new Xs(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Fe=class extends yo{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Zi=class extends xn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=tn,this.minFilter=tn,this.wrapR=ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Mo=class extends xn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=tn,this.minFilter=tn,this.wrapR=ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Go=class Go{constructor(t,e,n,i,r,a,o,l,c,f,h,u,d,p,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,f,h,u,d,p,x,g)}set(t,e,n,i,r,a,o,l,c,f,h,u,d,p,x,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=i,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=f,m[10]=h,m[14]=u,m[3]=d,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Go().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/Rs.setFromMatrixColumn(t,0).length(),r=1/Rs.setFromMatrixColumn(t,1).length(),a=1/Rs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),f=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let u=a*f,d=a*h,p=o*f,x=o*h;e[0]=l*f,e[4]=-l*h,e[8]=c,e[1]=d+p*c,e[5]=u-x*c,e[9]=-o*l,e[2]=x-u*c,e[6]=p+d*c,e[10]=a*l}else if(t.order==="YXZ"){let u=l*f,d=l*h,p=c*f,x=c*h;e[0]=u+x*o,e[4]=p*o-d,e[8]=a*c,e[1]=a*h,e[5]=a*f,e[9]=-o,e[2]=d*o-p,e[6]=x+u*o,e[10]=a*l}else if(t.order==="ZXY"){let u=l*f,d=l*h,p=c*f,x=c*h;e[0]=u-x*o,e[4]=-a*h,e[8]=p+d*o,e[1]=d+p*o,e[5]=a*f,e[9]=x-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let u=a*f,d=a*h,p=o*f,x=o*h;e[0]=l*f,e[4]=p*c-d,e[8]=u*c+x,e[1]=l*h,e[5]=x*c+u,e[9]=d*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let u=a*l,d=a*c,p=o*l,x=o*c;e[0]=l*f,e[4]=x-u*h,e[8]=p*h+d,e[1]=h,e[5]=a*f,e[9]=-o*f,e[2]=-c*f,e[6]=d*h+p,e[10]=u-x*h}else if(t.order==="XZY"){let u=a*l,d=a*c,p=o*l,x=o*c;e[0]=l*f,e[4]=-h,e[8]=c*f,e[1]=u*h+x,e[5]=a*f,e[9]=d*h-p,e[2]=p*h-d,e[6]=o*f,e[10]=x*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(C0,t,I0)}lookAt(t,e,n){let i=this.elements;return Cn.subVectors(t,e),Cn.lengthSq()===0&&(Cn.z=1),Cn.normalize(),Hi.crossVectors(n,Cn),Hi.lengthSq()===0&&(Math.abs(n.z)===1?Cn.x+=1e-4:Cn.z+=1e-4,Cn.normalize(),Hi.crossVectors(n,Cn)),Hi.normalize(),Fa.crossVectors(Cn,Hi),i[0]=Hi.x,i[4]=Fa.x,i[8]=Cn.x,i[1]=Hi.y,i[5]=Fa.y,i[9]=Cn.y,i[2]=Hi.z,i[6]=Fa.z,i[10]=Cn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],f=n[1],h=n[5],u=n[9],d=n[13],p=n[2],x=n[6],g=n[10],m=n[14],_=n[3],v=n[7],y=n[11],S=n[15],w=i[0],M=i[4],b=i[8],L=i[12],R=i[1],I=i[5],N=i[9],B=i[13],C=i[2],G=i[6],q=i[10],k=i[14],Y=i[3],X=i[7],tt=i[11],nt=i[15];return r[0]=a*w+o*R+l*C+c*Y,r[4]=a*M+o*I+l*G+c*X,r[8]=a*b+o*N+l*q+c*tt,r[12]=a*L+o*B+l*k+c*nt,r[1]=f*w+h*R+u*C+d*Y,r[5]=f*M+h*I+u*G+d*X,r[9]=f*b+h*N+u*q+d*tt,r[13]=f*L+h*B+u*k+d*nt,r[2]=p*w+x*R+g*C+m*Y,r[6]=p*M+x*I+g*G+m*X,r[10]=p*b+x*N+g*q+m*tt,r[14]=p*L+x*B+g*k+m*nt,r[3]=_*w+v*R+y*C+S*Y,r[7]=_*M+v*I+y*G+S*X,r[11]=_*b+v*N+y*q+S*tt,r[15]=_*L+v*B+y*k+S*nt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],f=t[2],h=t[6],u=t[10],d=t[14],p=t[3],x=t[7],g=t[11],m=t[15],_=l*d-c*u,v=o*d-c*h,y=o*u-l*h,S=a*d-c*f,w=a*u-l*f,M=a*h-o*f;return e*(x*_-g*v+m*y)-n*(p*_-g*S+m*w)+i*(p*v-x*S+m*M)-r*(p*y-x*w+g*M)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],f=t[10];return e*(a*f-o*c)-n*(r*f-o*l)+i*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],f=t[8],h=t[9],u=t[10],d=t[11],p=t[12],x=t[13],g=t[14],m=t[15],_=e*o-n*a,v=e*l-i*a,y=e*c-r*a,S=n*l-i*o,w=n*c-r*o,M=i*c-r*l,b=f*x-h*p,L=f*g-u*p,R=f*m-d*p,I=h*g-u*x,N=h*m-d*x,B=u*m-d*g,C=_*B-v*N+y*I+S*R-w*L+M*b;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let G=1/C;return t[0]=(o*B-l*N+c*I)*G,t[1]=(i*N-n*B-r*I)*G,t[2]=(x*M-g*w+m*S)*G,t[3]=(u*w-h*M-d*S)*G,t[4]=(l*R-a*B-c*L)*G,t[5]=(e*B-i*R+r*L)*G,t[6]=(g*y-p*M-m*v)*G,t[7]=(f*M-u*y+d*v)*G,t[8]=(a*N-o*R+c*b)*G,t[9]=(n*R-e*N-r*b)*G,t[10]=(p*w-x*y+m*_)*G,t[11]=(h*y-f*w-d*_)*G,t[12]=(o*L-a*I-l*b)*G,t[13]=(e*I-n*L+i*b)*G,t[14]=(x*v-p*S-g*_)*G,t[15]=(f*S-h*v+u*_)*G,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,f=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,f*o+n,f*l-i*a,0,c*l-i*o,f*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,f=a+a,h=o+o,u=r*c,d=r*f,p=r*h,x=a*f,g=a*h,m=o*h,_=l*c,v=l*f,y=l*h,S=n.x,w=n.y,M=n.z;return i[0]=(1-(x+m))*S,i[1]=(d+y)*S,i[2]=(p-v)*S,i[3]=0,i[4]=(d-y)*w,i[5]=(1-(u+m))*w,i[6]=(g+_)*w,i[7]=0,i[8]=(p+v)*M,i[9]=(g-_)*M,i[10]=(1-(u+x))*M,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Rs.set(i[0],i[1],i[2]).length(),o=Rs.set(i[4],i[5],i[6]).length(),l=Rs.set(i[8],i[9],i[10]).length();r<0&&(a=-a),Xn.copy(this);let c=1/a,f=1/o,h=1/l;return Xn.elements[0]*=c,Xn.elements[1]*=c,Xn.elements[2]*=c,Xn.elements[4]*=f,Xn.elements[5]*=f,Xn.elements[6]*=f,Xn.elements[8]*=h,Xn.elements[9]*=h,Xn.elements[10]*=h,e.setFromRotationMatrix(Xn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,i,r,a,o=Bn,l=!1){let c=this.elements,f=2*r/(e-t),h=2*r/(n-i),u=(e+t)/(e-t),d=(n+i)/(n-i),p,x;if(l)p=r/(a-r),x=a*r/(a-r);else if(o===Bn)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Vs)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=f,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Bn,l=!1){let c=this.elements,f=2/(e-t),h=2/(n-i),u=-(e+t)/(e-t),d=-(n+i)/(n-i),p,x;if(l)p=1/(a-r),x=a/(a-r);else if(o===Bn)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===Vs)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=f,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=h,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};Go.prototype.isMatrix4=!0;var le=Go,Rs=new U,Xn=new le,C0=new U(0,0,0),I0=new U(1,1,1),Hi=new U,Fa=new U,Cn=new U,Df=new le,Nf=new kn,Ei=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],f=i[9],h=i[2],u=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(se(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-f,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-se(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(se(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-se(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(se(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-se(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-f,d),this._y=0);break;default:Ft("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Df.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Df,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Nf.setFromEuler(this),this.setFromQuaternion(Nf,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ei.DEFAULT_ORDER="XYZ";var Dr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},P0=0,Ff=new U,Cs=new kn,_i=new le,Oa=new U,Mr=new U,L0=new U,D0=new kn,Of=new U(1,0,0),Uf=new U(0,1,0),zf=new U(0,0,1),Bf={type:"added"},N0={type:"removed"},Is={type:"childadded",child:null},Lc={type:"childremoved",child:null},en=class s extends ii{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:P0++}),this.uuid=ua(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new U,e=new Ei,n=new kn,i=new U(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new le},normalMatrix:{value:new Gt}}),this.matrix=new le,this.matrixWorld=new le,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Dr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Cs.setFromAxisAngle(t,e),this.quaternion.multiply(Cs),this}rotateOnWorldAxis(t,e){return Cs.setFromAxisAngle(t,e),this.quaternion.premultiply(Cs),this}rotateX(t){return this.rotateOnAxis(Of,t)}rotateY(t){return this.rotateOnAxis(Uf,t)}rotateZ(t){return this.rotateOnAxis(zf,t)}translateOnAxis(t,e){return Ff.copy(t).applyQuaternion(this.quaternion),this.position.add(Ff.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Of,t)}translateY(t){return this.translateOnAxis(Uf,t)}translateZ(t){return this.translateOnAxis(zf,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(_i.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Oa.copy(t):Oa.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Mr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?_i.lookAt(Mr,Oa,this.up):_i.lookAt(Oa,Mr,this.up),this.quaternion.setFromRotationMatrix(_i),i&&(_i.extractRotation(i.matrixWorld),Cs.setFromRotationMatrix(_i),this.quaternion.premultiply(Cs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(kt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Bf),Is.child=t,this.dispatchEvent(Is),Is.child=null):kt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(N0),Lc.child=t,this.dispatchEvent(Lc),Lc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),_i.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),_i.multiply(t.parent.matrixWorld)),t.applyMatrix4(_i),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Bf),Is.child=t,this.dispatchEvent(Is),Is.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,t,L0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,D0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,f=l.length;c<f;c++){let h=l[c];r(t.shapes,h)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),f=a(t.images),h=a(t.shapes),u=a(t.skeletons),d=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),f.length>0&&(n.images=f),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){let l=[];for(let c in o){let f=o[c];delete f.metadata,l.push(f)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};en.DEFAULT_UP=new U(0,1,0);en.DEFAULT_MATRIX_AUTO_UPDATE=!0;en.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Qe=class extends en{constructor(){super(),this.isGroup=!0,this.type="Group"}},F0={type:"move"},qs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Qe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Qe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Qe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let f=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=f.position.distanceTo(h.position),d=.02,p=.005;c.inputState.pinching&&u>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(F0)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Qe;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Vu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Vi={h:0,s:0,l:0},Ua={h:0,s:0,l:0};function Dc(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var ft=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ke){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Jt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=Jt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Jt.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=Jt.workingColorSpace){if(t=b0(t,1),e=se(e,0,1),n=se(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Dc(a,r,t+1/3),this.g=Dc(a,r,t),this.b=Dc(a,r,t-1/3)}return Jt.colorSpaceToWorking(this,i),this}setStyle(t,e=ke){function n(r){r!==void 0&&parseFloat(r)<1&&Ft("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ft("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Ft("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ke){let n=Vu[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ft("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=bi(t.r),this.g=bi(t.g),this.b=bi(t.b),this}copyLinearToSRGB(t){return this.r=Gs(t.r),this.g=Gs(t.g),this.b=Gs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ke){return Jt.workingToColorSpace(fn.copy(this),t),Math.round(se(fn.r*255,0,255))*65536+Math.round(se(fn.g*255,0,255))*256+Math.round(se(fn.b*255,0,255))}getHexString(t=ke){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Jt.workingColorSpace){Jt.workingToColorSpace(fn.copy(this),e);let n=fn.r,i=fn.g,r=fn.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,f=(o+a)/2;if(o===a)l=0,c=0;else{let h=a-o;switch(c=f<=.5?h/(a+o):h/(2-a-o),a){case n:l=(i-r)/h+(i<r?6:0);break;case i:l=(r-n)/h+2;break;case r:l=(n-i)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=f,t}getRGB(t,e=Jt.workingColorSpace){return Jt.workingToColorSpace(fn.copy(this),e),t.r=fn.r,t.g=fn.g,t.b=fn.b,t}getStyle(t=ke){Jt.workingToColorSpace(fn.copy(this),t);let e=fn.r,n=fn.g,i=fn.b;return t!==ke?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Vi),this.setHSL(Vi.h+t,Vi.s+e,Vi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Vi),t.getHSL(Ua);let n=Ac(Vi.h,Ua.h,e),i=Ac(Vi.s,Ua.s,e),r=Ac(Vi.l,Ua.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},fn=new ft;ft.NAMES=Vu;var Nr=class s{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new ft(t),this.density=e}clone(){return new s(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Ys=class extends en{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ei,this.environmentIntensity=1,this.environmentRotation=new Ei,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},qn=new U,vi=new U,Nc=new U,yi=new U,Ps=new U,Ls=new U,kf=new U,Fc=new U,Oc=new U,Uc=new U,zc=new de,Bc=new de,kc=new de,Yi=class s{constructor(t=new U,e=new U,n=new U){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),qn.subVectors(t,e),i.cross(qn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){qn.subVectors(i,e),vi.subVectors(n,e),Nc.subVectors(t,e);let a=qn.dot(qn),o=qn.dot(vi),l=qn.dot(Nc),c=vi.dot(vi),f=vi.dot(Nc),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;let u=1/h,d=(c*l-o*f)*u,p=(a*f-o*l)*u;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,yi)===null?!1:yi.x>=0&&yi.y>=0&&yi.x+yi.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,yi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,yi.x),l.addScaledVector(a,yi.y),l.addScaledVector(o,yi.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return zc.setScalar(0),Bc.setScalar(0),kc.setScalar(0),zc.fromBufferAttribute(t,e),Bc.fromBufferAttribute(t,n),kc.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(zc,r.x),a.addScaledVector(Bc,r.y),a.addScaledVector(kc,r.z),a}static isFrontFacing(t,e,n,i){return qn.subVectors(n,e),vi.subVectors(t,e),qn.cross(vi).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return qn.subVectors(this.c,this.b),vi.subVectors(this.a,this.b),qn.cross(vi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;Ps.subVectors(i,n),Ls.subVectors(r,n),Fc.subVectors(t,n);let l=Ps.dot(Fc),c=Ls.dot(Fc);if(l<=0&&c<=0)return e.copy(n);Oc.subVectors(t,i);let f=Ps.dot(Oc),h=Ls.dot(Oc);if(f>=0&&h<=f)return e.copy(i);let u=l*h-f*c;if(u<=0&&l>=0&&f<=0&&l-f>0)return a=l/(l-f),e.copy(n).addScaledVector(Ps,a);Uc.subVectors(t,r);let d=Ps.dot(Uc),p=Ls.dot(Uc);if(p>=0&&d<=p)return e.copy(r);let x=d*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(Ls,o);let g=f*p-d*h;if(g<=0&&h-f>=0&&d-p>=0)return kf.subVectors(r,i),o=(h-f)/(h-f+(d-p)),e.copy(i).addScaledVector(kf,o);let m=1/(g+x+u);return a=x*m,o=u*m,e.copy(n).addScaledVector(Ps,a).addScaledVector(Ls,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},si=class{constructor(t=new U(1/0,1/0,1/0),e=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Yn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Yn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Yn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Yn):Yn.fromBufferAttribute(r,a),Yn.applyMatrix4(t.matrixWorld),this.expandByPoint(Yn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),za.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),za.copy(n.boundingBox)),za.applyMatrix4(t.matrixWorld),this.union(za)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Yn),Yn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Sr),Ba.subVectors(this.max,Sr),Ds.subVectors(t.a,Sr),Ns.subVectors(t.b,Sr),Fs.subVectors(t.c,Sr),Wi.subVectors(Ns,Ds),Xi.subVectors(Fs,Ns),hs.subVectors(Ds,Fs);let e=[0,-Wi.z,Wi.y,0,-Xi.z,Xi.y,0,-hs.z,hs.y,Wi.z,0,-Wi.x,Xi.z,0,-Xi.x,hs.z,0,-hs.x,-Wi.y,Wi.x,0,-Xi.y,Xi.x,0,-hs.y,hs.x,0];return!Gc(e,Ds,Ns,Fs,Ba)||(e=[1,0,0,0,1,0,0,0,1],!Gc(e,Ds,Ns,Fs,Ba))?!1:(ka.crossVectors(Wi,Xi),e=[ka.x,ka.y,ka.z],Gc(e,Ds,Ns,Fs,Ba))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Yn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Yn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Mi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Mi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Mi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Mi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Mi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Mi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Mi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Mi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Mi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Mi=[new U,new U,new U,new U,new U,new U,new U,new U],Yn=new U,za=new si,Ds=new U,Ns=new U,Fs=new U,Wi=new U,Xi=new U,hs=new U,Sr=new U,Ba=new U,ka=new U,fs=new U;function Gc(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){fs.fromArray(s,r);let o=i.x*Math.abs(fs.x)+i.y*Math.abs(fs.y)+i.z*Math.abs(fs.z),l=t.dot(fs),c=e.dot(fs),f=n.dot(fs);if(Math.max(-Math.max(l,c,f),Math.min(l,c,f))>o)return!1}return!0}var Be=new U,Ga=new Lt,O0=0,Ne=class extends ii{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:O0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Uu,this.updateRanges=[],this.gpuType=Gn,this.version=0,this._normalizationScale=t!==void 0?Sh(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ga.fromBufferAttribute(this,e),Ga.applyMatrix3(t),this.setXY(e,Ga.x,Ga.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix3(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix4(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.applyNormalMatrix(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.transformDirection(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):w0(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):E0(t,this.array)}};var Fr=class extends Ne{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Or=class extends Ne{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var jt=class extends Ne{constructor(t,e,n){super(new Float32Array(t),e,n)}},U0=new si,br=new U,Hc=new U,ri=class{constructor(t=new U,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):U0.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;br.subVectors(t,this.center);let e=br.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(br,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Hc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(br.copy(t.center).add(Hc)),this.expandByPoint(br.copy(t.center).sub(Hc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},z0=0,zn=new le,Vc=new en,Os=new U,In=new si,wr=new si,$e=new U,we=class s extends ii{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:z0++}),this.uuid=ua(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(M0(t)?Or:Fr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Gt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return zn.makeRotationFromQuaternion(t),this.applyMatrix4(zn),this}rotateX(t){return zn.makeRotationX(t),this.applyMatrix4(zn),this}rotateY(t){return zn.makeRotationY(t),this.applyMatrix4(zn),this}rotateZ(t){return zn.makeRotationZ(t),this.applyMatrix4(zn),this}translate(t,e,n){return zn.makeTranslation(t,e,n),this.applyMatrix4(zn),this}scale(t,e,n){return zn.makeScale(t,e,n),this.applyMatrix4(zn),this}lookAt(t){return Vc.lookAt(t),Vc.updateMatrix(),this.applyMatrix4(Vc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Os).negate(),this.translate(Os.x,Os.y,Os.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new jt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&Ft("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new si);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){kt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];In.setFromBufferAttribute(r),this.morphTargetsRelative?($e.addVectors(this.boundingBox.min,In.min),this.boundingBox.expandByPoint($e),$e.addVectors(this.boundingBox.max,In.max),this.boundingBox.expandByPoint($e)):(this.boundingBox.expandByPoint(In.min),this.boundingBox.expandByPoint(In.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&kt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ri);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){kt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(t){let n=this.boundingSphere.center;if(In.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];wr.setFromBufferAttribute(o),this.morphTargetsRelative?($e.addVectors(In.min,wr.min),In.expandByPoint($e),$e.addVectors(In.max,wr.max),In.expandByPoint($e)):(In.expandByPoint(wr.min),In.expandByPoint(wr.max))}In.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)$e.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared($e));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,f=o.count;c<f;c++)$e.fromBufferAttribute(o,c),l&&(Os.fromBufferAttribute(t,c),$e.add(Os)),i=Math.max(i,n.distanceToSquared($e))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&kt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){kt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Ne(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let L=0;L<n.count;L++)o[L]=new U,l[L]=new U;let f=new U,h=new U,u=new U,d=new Lt,p=new Lt,x=new Lt,g=new U,m=new U;function _(L,R,I){c[L]=c[R]=c[I]=1,f.fromBufferAttribute(n,L),h.fromBufferAttribute(n,R),u.fromBufferAttribute(n,I),d.fromBufferAttribute(r,L),p.fromBufferAttribute(r,R),x.fromBufferAttribute(r,I),h.sub(f),u.sub(f),p.sub(d),x.sub(d);let N=1/(p.x*x.y-x.x*p.y);isFinite(N)&&(g.copy(h).multiplyScalar(x.y).addScaledVector(u,-p.y).multiplyScalar(N),m.copy(u).multiplyScalar(p.x).addScaledVector(h,-x.x).multiplyScalar(N),o[L].add(g),o[R].add(g),o[I].add(g),l[L].add(m),l[R].add(m),l[I].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let L=0,R=v.length;L<R;++L){let I=v[L],N=I.start,B=I.count;for(let C=N,G=N+B;C<G;C+=3)_(t.getX(C+0),t.getX(C+1),t.getX(C+2))}let y=new U,S=new U,w=new U,M=new U;function b(L){w.fromBufferAttribute(i,L),M.copy(w);let R=o[L];y.copy(R),y.sub(w.multiplyScalar(w.dot(R))).normalize(),S.crossVectors(M,R);let N=S.dot(l[L])<0?-1:1;a.setXYZW(L,y.x,y.y,y.z,N)}for(let L=0,R=n.count;L<R;++L)c[L]&&b(L);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Ne(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let i=new U,r=new U,a=new U,o=new U,l=new U,c=new U,f=new U,h=new U;if(t)for(let u=0,d=t.count;u<d;u+=3){let p=t.getX(u+0),x=t.getX(u+1),g=t.getX(u+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,g),f.subVectors(a,r),h.subVectors(i,r),f.cross(h),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),o.add(f),l.add(f),c.add(f),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,d=e.count;u<d;u+=3)i.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),f.subVectors(a,r),h.subVectors(i,r),f.cross(h),n.setXYZ(u+0,f.x,f.y,f.z),n.setXYZ(u+1,f.x,f.y,f.z),n.setXYZ(u+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)$e.fromBufferAttribute(t,e),$e.normalize(),t.setXYZ(e,$e.x,$e.y,$e.z)}toNonIndexed(){function t(o,l){let c=o.array,f=o.itemSize,h=o.normalized,u=new c.constructor(l.length*f),d=0,p=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?d=l[x]*o.data.stride+o.offset:d=l[x]*f;for(let m=0;m<f;m++)u[p++]=c[d++]}return new Ne(u,f,h)}if(this.index===null)return Ft("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let f=0,h=c.length;f<h;f++){let u=c[f],d=t(u,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],f=[];for(let h=0,u=c.length;h<u;h++){let d=c[h];f.push(d.toJSON(t.data))}f.length>0&&(i[l]=f,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let f=i[c];this.setAttribute(c,f.clone(e))}let r=t.morphAttributes;for(let c in r){let f=[],h=r[c];for(let u=0,d=h.length;u<d;u++)f.push(h[u].clone(e));this.morphAttributes[c]=f}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,f=a.length;c<f;c++){let h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Wc=new U,B0=new U,k0=new Gt,Pn=class{constructor(t=new U(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Wc.subVectors(n,e).cross(B0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(Wc),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||k0.getNormalMatrix(t),i=this.coplanarPoint(Wc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},G0=0,ai=class extends ii{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:G0++}),this.uuid=ua(),this.name="",this.type="Material",this.blending=tr,this.side=Zn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=oh,this.blendDst=lh,this.blendEquation=xs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ft(0,0,0),this.blendAlpha=0,this.depthFunc=Hs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Pu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=oo,this.stencilZFail=oo,this.stencilZPass=oo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Ft(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ft(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new ft().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Pn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Lt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Lt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Si=new U,Xc=new U,Ha=new U,Va=new U,Zs=class{constructor(t=new U,e=new U(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Si)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Si.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Si.copy(this.origin).addScaledVector(this.direction,e),Si.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Xc.copy(t).add(e).multiplyScalar(.5),Ha.copy(e).sub(t).normalize(),Va.copy(this.origin).sub(Xc);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Ha),o=Va.dot(this.direction),l=-Va.dot(Ha),c=Va.lengthSq(),f=Math.abs(1-a*a),h,u,d,p;if(f>0)if(h=a*l-o,u=a*o-l,p=r*f,h>=0)if(u>=-p)if(u<=p){let x=1/f;h*=x,u*=x,d=h*(h+a*u+2*o)+u*(a*h+u+2*l)+c}else u=r,h=Math.max(0,-(a*u+o)),d=-h*h+u*(u+2*l)+c;else u=-r,h=Math.max(0,-(a*u+o)),d=-h*h+u*(u+2*l)+c;else u<=-p?(h=Math.max(0,-(-a*r+o)),u=h>0?-r:Math.min(Math.max(-r,-l),r),d=-h*h+u*(u+2*l)+c):u<=p?(h=0,u=Math.min(Math.max(-r,-l),r),d=u*(u+2*l)+c):(h=Math.max(0,-(a*r+o)),u=h>0?r:Math.min(Math.max(-r,-l),r),d=-h*h+u*(u+2*l)+c);else u=a>0?-r:r,h=Math.max(0,-(a*u+o)),d=-h*h+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(Xc).addScaledVector(Ha,u),d}intersectSphere(t,e){if(t.radius<0)return null;Si.subVectors(t.center,this.origin);let n=Si.dot(this.direction),i=Si.dot(Si)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l,c=1/this.direction.x,f=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,i=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,i=(t.min.x-u.x)*c),f>=0?(r=(t.min.y-u.y)*f,a=(t.max.y-u.y)*f):(r=(t.max.y-u.y)*f,a=(t.min.y-u.y)*f),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),h>=0?(o=(t.min.z-u.z)*h,l=(t.max.z-u.z)*h):(o=(t.max.z-u.z)*h,l=(t.min.z-u.z)*h),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Si)!==null}intersectTriangle(t,e,n,i,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,f=o.z,h=t.x-a.x,u=t.y-a.y,d=t.z-a.z,p=e.x-a.x,x=e.y-a.y,g=e.z-a.z,m=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(l),S=Math.abs(c),w=Math.abs(f),M,b,L,R,I,N,B,C,G,q,k,Y;if(y>=S&&y>=w?(L=l,N=h,G=p,Y=m,l>=0?(M=c,b=f,R=u,I=d,B=x,C=g,q=_,k=v):(M=f,b=c,R=d,I=u,B=g,C=x,q=v,k=_)):S>=w?(L=c,N=u,G=x,Y=_,c>=0?(M=f,b=l,R=d,I=h,B=g,C=p,q=v,k=m):(M=l,b=f,R=h,I=d,B=p,C=g,q=m,k=v)):(L=f,N=d,G=g,Y=v,f>=0?(M=l,b=c,R=h,I=u,B=p,C=x,q=m,k=_):(M=c,b=l,R=u,I=h,B=x,C=p,q=_,k=m)),L===0)return null;let X=M/L,tt=b/L,nt=1/L,yt=R-X*N,Wt=I-tt*N,j=B-X*G,xt=C-tt*G,bt=q-X*Y,Dt=k-tt*Y,_t=bt*xt-Dt*j,qt=yt*Dt-Wt*bt,Ue=j*Wt-xt*yt;if(i){if(_t<0||qt<0||Ue<0)return null}else if((_t<0||qt<0||Ue<0)&&(_t>0||qt>0||Ue>0))return null;let Ot=_t+qt+Ue;if(Ot===0)return null;let fe=nt*(_t*N+qt*G+Ue*Y);return(Ot>0?fe<0:fe>0)?null:this.at(fe/Ot,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ti=class extends ai{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ft(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ei,this.combine=ch,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Gf=new le,us=new Zs,Wa=new ri,Hf=new U,Xa=new U,qa=new U,Ya=new U,qc=new U,Za=new U,Vf=new U,Ka=new U,pe=class extends en{constructor(t=new we,e=new Ti){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(r&&o){Za.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let f=o[l],h=r[l];f!==0&&(qc.fromBufferAttribute(h,t),a?Za.addScaledVector(qc,f):Za.addScaledVector(qc.sub(e),f))}e.add(Za)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Wa.copy(n.boundingSphere),Wa.applyMatrix4(r),us.copy(t.ray).recast(t.near),!(Wa.containsPoint(us.origin)===!1&&(us.intersectSphere(Wa,Hf)===null||us.origin.distanceToSquared(Hf)>(t.far-t.near)**2))&&(Gf.copy(r).invert(),us.copy(t.ray).applyMatrix4(Gf),!(n.boundingBox!==null&&us.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,us)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,f=r.attributes.uv1,h=r.attributes.normal,u=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=u.length;p<x;p++){let g=u[p],m=a[g.materialIndex],_=Math.max(g.start,d.start),v=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let y=_,S=v;y<S;y+=3){let w=o.getX(y),M=o.getX(y+1),b=o.getX(y+2);i=Ja(this,m,t,n,c,f,h,w,M,b),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let _=o.getX(g),v=o.getX(g+1),y=o.getX(g+2);i=Ja(this,a,t,n,c,f,h,_,v,y),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=u.length;p<x;p++){let g=u[p],m=a[g.materialIndex],_=Math.max(g.start,d.start),v=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let y=_,S=v;y<S;y+=3){let w=y,M=y+1,b=y+2;i=Ja(this,m,t,n,c,f,h,w,M,b),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let _=g,v=g+1,y=g+2;i=Ja(this,a,t,n,c,f,h,_,v,y),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function H0(s,t,e,n,i,r,a,o){let l;if(t.side===on?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===Zn,o),l===null)return null;Ka.copy(o),Ka.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Ka);return c<e.near||c>e.far?null:{distance:c,point:Ka.clone(),object:s}}function Ja(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,Xa),s.getVertexPosition(l,qa),s.getVertexPosition(c,Ya);let f=H0(s,t,e,n,Xa,qa,Ya,Vf);if(f){let h=new U;Yi.getBarycoord(Vf,Xa,qa,Ya,h),i&&(f.uv=Yi.getInterpolatedAttribute(i,o,l,c,h,new Lt)),r&&(f.uv1=Yi.getInterpolatedAttribute(r,o,l,c,h,new Lt)),a&&(f.normal=Yi.getInterpolatedAttribute(a,o,l,c,h,new U),f.normal.dot(n.direction)>0&&f.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new U,materialIndex:0};Yi.getNormal(Xa,qa,Ya,u.normal),f.face=u,f.barycoord=h}return f}var Ai=class extends xn{constructor(t=null,e=1,n=1,i,r,a,o,l,c=tn,f=tn,h,u){super(null,a,o,l,c,f,i,r,h,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ki=class extends Ne{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Us=new le,Wf=new le,$a=[],Xf=new si,V0=new le,Er=new pe,Tr=new ri,Ks=class extends pe{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ki(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,V0)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new si),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Us),Xf.copy(t.boundingBox).applyMatrix4(Us),this.boundingBox.union(Xf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ri),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Us),Tr.copy(t.boundingSphere).applyMatrix4(Us),this.boundingSphere.union(Tr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Er.geometry=this.geometry,Er.material=this.material,Er.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Tr.copy(this.boundingSphere),Tr.applyMatrix4(n),t.ray.intersectsSphere(Tr)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Us),Wf.multiplyMatrices(n,Us),Er.matrixWorld=Wf,Er.raycast(t,$a);for(let a=0,o=$a.length;a<o;a++){let l=$a[a];l.instanceId=r,l.object=this,e.push(l)}$a.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Ki(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ai(new Float32Array(i*this.count),i,this.count,ir,Gn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ds=new ri,W0=new Lt(.5,.5),ja=new U,Ji=class{constructor(t=new Pn,e=new Pn,n=new Pn,i=new Pn,r=new Pn,a=new Pn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Bn,n=!1){let i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],f=r[4],h=r[5],u=r[6],d=r[7],p=r[8],x=r[9],g=r[10],m=r[11],_=r[12],v=r[13],y=r[14],S=r[15];if(i[0].setComponents(c-a,d-f,m-p,S-_).normalize(),i[1].setComponents(c+a,d+f,m+p,S+_).normalize(),i[2].setComponents(c+o,d+h,m+x,S+v).normalize(),i[3].setComponents(c-o,d-h,m-x,S-v).normalize(),n)i[4].setComponents(l,u,g,y).normalize(),i[5].setComponents(c-l,d-u,m-g,S-y).normalize();else if(i[4].setComponents(c-l,d-u,m-g,S-y).normalize(),e===Bn)i[5].setComponents(c+l,d+u,m+g,S+y).normalize();else if(e===Vs)i[5].setComponents(l,u,g,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ds.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ds.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ds)}intersectsSprite(t){ds.center.set(0,0,0);let e=W0.distanceTo(t.center);return ds.radius=.7071067811865476+e,ds.applyMatrix4(t.matrixWorld),this.intersectsSphere(ds)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(ja.x=i.normal.x>0?t.max.x:t.min.x,ja.y=i.normal.y>0?t.max.y:t.min.y,ja.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(ja)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},qf=new le,So=class s{constructor(){this.coordinateSystem=Bn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let r=e[i];qf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new Ji),n[i].setFromProjectionMatrix(qf,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new Ji),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new s().copy(this)}};var bo=class extends ai{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ft(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},wo=new U,Eo=new U,Yf=new le,Ar=new Zs,Qa=new ri,Yc=new U,Zf=new U,To=class extends en{constructor(t=new we,e=new bo){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)wo.fromBufferAttribute(e,i-1),Eo.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=wo.distanceTo(Eo);t.setAttribute("lineDistance",new jt(n,1))}else Ft("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Qa.copy(n.boundingSphere),Qa.applyMatrix4(i),Qa.radius+=r,t.ray.intersectsSphere(Qa)===!1)return;Yf.copy(i).invert(),Ar.copy(t.ray).applyMatrix4(Yf);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,f=n.index,u=n.attributes.position;if(f!==null){let d=Math.max(0,a.start),p=Math.min(f.count,a.start+a.count);for(let x=d,g=p-1;x<g;x+=c){let m=f.getX(x),_=f.getX(x+1),v=to(this,t,Ar,l,m,_,x);v&&e.push(v)}if(this.isLineLoop){let x=f.getX(p-1),g=f.getX(d),m=to(this,t,Ar,l,x,g,p-1);m&&e.push(m)}}else{let d=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let x=d,g=p-1;x<g;x+=c){let m=to(this,t,Ar,l,x,x+1,x);m&&e.push(m)}if(this.isLineLoop){let x=to(this,t,Ar,l,p-1,d,p-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function to(s,t,e,n,i,r,a){let o=s.geometry.attributes.position;if(wo.fromBufferAttribute(o,i),Eo.fromBufferAttribute(o,r),e.distanceSqToSegment(wo,Eo,Yc,Zf)>n)return;Yc.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(Yc);if(!(c<t.near||c>t.far))return{distance:c,point:Zf.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var Kf=new U,Jf=new U,Ur=class extends To{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)Kf.fromBufferAttribute(e,i),Jf.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Kf.distanceTo(Jf);t.setAttribute("lineDistance",new jt(n,1))}else Ft("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Ao=class extends ai{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ft(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},$f=new le,Qc=new Zs,eo=new ri,no=new U,zr=class extends en{constructor(t=new we,e=new Ao){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),eo.copy(n.boundingSphere),eo.applyMatrix4(i),eo.radius+=r,t.ray.intersectsSphere(eo)===!1)return;$f.copy(i).invert(),Qc.copy(t.ray).applyMatrix4($f);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,h=n.attributes.position;if(c!==null){let u=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let p=u,x=d;p<x;p++){let g=c.getX(p);no.fromBufferAttribute(h,g),jf(no,g,l,i,t,e,this)}}else{let u=Math.max(0,a.start),d=Math.min(h.count,a.start+a.count);for(let p=u,x=d;p<x;p++)no.fromBufferAttribute(h,p),jf(no,p,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function jf(s,t,e,n,i,r,a){let o=Qc.distanceSqToPoint(s);if(o<e){let l=new U;Qc.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Br=class extends xn{constructor(t=[],e=vs,n,i,r,a,o,l,c,f){super(t,e,n,i,r,a,o,l,c,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},kr=class extends xn{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Ri=class extends xn{constructor(t,e,n=Kn,i,r,a,o=tn,l=tn,c,f=wi,h=1){if(f!==wi&&f!==Li)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:h};super(u,i,r,a,o,l,f,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Xs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Gr=class extends Ri{constructor(t,e=Kn,n=vs,i,r,a=tn,o=tn,l,c=wi){let f={width:t,height:t,depth:1},h=[f,f,f,f,f,f];super(t,t,e,n,i,r,a,o,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Hr=class extends xn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},$i=class s extends we{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],f=[],h=[],u=0,d=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,i,a,2),p("x","z","y",1,-1,t,n,-e,i,a,3),p("x","y","z",1,-1,t,e,n,i,r,4),p("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new jt(c,3)),this.setAttribute("normal",new jt(f,3)),this.setAttribute("uv",new jt(h,2));function p(x,g,m,_,v,y,S,w,M,b,L){let R=y/M,I=S/b,N=y/2,B=S/2,C=w/2,G=M+1,q=b+1,k=0,Y=0,X=new U;for(let tt=0;tt<q;tt++){let nt=tt*I-B;for(let yt=0;yt<G;yt++){let Wt=yt*R-N;X[x]=Wt*_,X[g]=nt*v,X[m]=C,c.push(X.x,X.y,X.z),X[x]=0,X[g]=0,X[m]=w>0?1:-1,f.push(X.x,X.y,X.z),h.push(yt/M),h.push(1-tt/b),k+=1}}for(let tt=0;tt<b;tt++)for(let nt=0;nt<M;nt++){let yt=u+nt+G*tt,Wt=u+nt+G*(tt+1),j=u+(nt+1)+G*(tt+1),xt=u+(nt+1)+G*tt;l.push(yt,Wt,xt),l.push(Wt,j,xt),Y+=6}o.addGroup(d,Y,L),d+=Y,u+=k}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Vr=class s extends we{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new U,f=new Lt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let h=0,u=3;h<=e;h++,u+=3){let d=n+h/e*i;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),f.x=(a[u]/t+1)/2,f.y=(a[u+1]/t+1)/2,l.push(f.x,f.y)}for(let h=1;h<=e;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new jt(a,3)),this.setAttribute("normal",new jt(o,3)),this.setAttribute("uv",new jt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Wr=class s extends we{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let f=[],h=[],u=[],d=[],p=0,x=[],g=n/2,m=0;_(),a===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(f),this.setAttribute("position",new jt(h,3)),this.setAttribute("normal",new jt(u,3)),this.setAttribute("uv",new jt(d,2));function _(){let y=new U,S=new U,w=0,M=(e-t)/n;for(let b=0;b<=r;b++){let L=[],R=b/r,I=R*(e-t)+t;for(let N=0;N<=i;N++){let B=N/i,C=B*l+o,G=Math.sin(C),q=Math.cos(C);S.x=I*G,S.y=-R*n+g,S.z=I*q,h.push(S.x,S.y,S.z),y.set(G,M,q).normalize(),u.push(y.x,y.y,y.z),d.push(B,1-R),L.push(p++)}x.push(L)}for(let b=0;b<i;b++)for(let L=0;L<r;L++){let R=x[L][b],I=x[L+1][b],N=x[L+1][b+1],B=x[L][b+1];(t>0||L!==0)&&(f.push(R,I,B),w+=3),(e>0||L!==r-1)&&(f.push(I,N,B),w+=3)}c.addGroup(m,w,0),m+=w}function v(y){let S=p,w=new Lt,M=new U,b=0,L=y===!0?t:e,R=y===!0?1:-1;for(let N=1;N<=i;N++)h.push(0,g*R,0),u.push(0,R,0),d.push(.5,.5),p++;let I=p;for(let N=0;N<=i;N++){let C=N/i*l+o,G=Math.cos(C),q=Math.sin(C);M.x=L*q,M.y=g*R,M.z=L*G,h.push(M.x,M.y,M.z),u.push(0,R,0),w.x=G*.5+.5,w.y=q*.5*R+.5,d.push(w.x,w.y),p++}for(let N=0;N<i;N++){let B=S+N,C=I+N;y===!0?f.push(C,C+1,B):f.push(C+1,C,B),b+=3}c.addGroup(m,b,y===!0?1:2),m+=b}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Ci=class s extends we{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,f=l+1,h=t/o,u=e/l,d=[],p=[],x=[],g=[];for(let m=0;m<f;m++){let _=m*u-a;for(let v=0;v<c;v++){let y=v*h-r;p.push(y,-_,0),x.push(0,0,1),g.push(v/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let _=0;_<o;_++){let v=_+c*m,y=_+c*(m+1),S=_+1+c*(m+1),w=_+1+c*m;d.push(v,y,w),d.push(y,S,w)}this.setIndex(d),this.setAttribute("position",new jt(p,3)),this.setAttribute("normal",new jt(x,3)),this.setAttribute("uv",new jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var ms=class s extends we{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,f=[],h=new U,u=new U,d=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){let _=[],v=m/n,y=a+v*o,S=t*Math.cos(y),w=Math.sqrt(t*t-S*S),M=0;m===0&&a===0?M=.5/e:m===n&&l===Math.PI&&(M=-.5/e);for(let b=0;b<=e;b++){let L=b/e,R=i+L*r;h.x=-w*Math.cos(R),h.y=S,h.z=w*Math.sin(R),p.push(h.x,h.y,h.z),u.copy(h).normalize(),x.push(u.x,u.y,u.z),g.push(L+M,1-v),_.push(c++)}f.push(_)}for(let m=0;m<n;m++)for(let _=0;_<e;_++){let v=f[m][_+1],y=f[m][_],S=f[m+1][_],w=f[m+1][_+1];(m!==0||a>0)&&d.push(v,y,w),(m!==n-1||l<Math.PI)&&d.push(y,S,w)}this.setIndex(d),this.setAttribute("position",new jt(p,3)),this.setAttribute("normal",new jt(x,3)),this.setAttribute("uv",new jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Ms(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];if(Qf(i))i.isRenderTargetTexture?(Ft("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(Qf(i[0])){let r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function pn(s){let t={};for(let e=0;e<s.length;e++){let n=Ms(s[e]);for(let i in n)t[i]=n[i]}return t}function Qf(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function X0(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function bh(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Jt.workingColorSpace}var Ni={clone:Ms,merge:pn},q0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Y0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,me=class extends ai{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=q0,this.fragmentShader=Y0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ms(t.uniforms),this.uniformsGroups=X0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new ft().setHex(i.value);break;case"v2":this.uniforms[n].value=new Lt().fromArray(i.value);break;case"v3":this.uniforms[n].value=new U().fromArray(i.value);break;case"v4":this.uniforms[n].value=new de().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Gt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new le().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Js=class extends me{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},oi=class extends ai{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ft(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ft(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Rl,this.normalScale=new Lt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ei,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Ro=class extends ai{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Cu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Co=class extends ai{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function zs(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function io(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var ji=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Io=class extends ji{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Jc,endingEnd:Jc}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case $c:r=t,o=2*e-n;break;case jc:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case $c:a=t,l=2*n-e;break;case jc:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,f=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*f,this._offsetNext=a*f}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,f=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,d=this._weightNext,p=(n-e)/(i-e),x=p*p,g=x*p,m=-u*g+2*u*x-u*p,_=(1+u)*g+(-1.5-2*u)*x+(-.5+u)*p+1,v=(-1-d)*g+(1.5+d)*x+.5*p,y=d*g-d*x;for(let S=0;S!==o;++S)r[S]=m*a[f+S]+_*a[c+S]+v*a[l+S]+y*a[h+S];return r}},Po=class extends ji{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,f=(n-e)/(i-e),h=1-f;for(let u=0;u!==o;++u)r[u]=a[c+u]*h+a[l+u]*f;return r}},Lo=class extends ji{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},Do=class extends ji{interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,f=this.inTangents,h=this.outTangents;if(!f||!h){let p=(n-e)/(i-e),x=1-p;for(let g=0;g!==o;++g)r[g]=a[c+g]*x+a[l+g]*p;return r}let u=o*2,d=t-1;for(let p=0;p!==o;++p){let x=a[c+p],g=a[l+p],m=d*u+p*2,_=h[m],v=h[m+1],y=t*u+p*2,S=f[y],w=f[y+1],M=K0(n,e,_,S,i);r[p]=Wu(M,x,v,w,g)}return r}};function Wu(s,t,e,n,i){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*n+s*s*s*i}function Z0(s,t,e,n,i){let r=1-s;return 3*r*r*(e-t)+6*r*s*(n-e)+3*s*s*(i-n)}function K0(s,t,e,n,i){let r=(s-t)/(i-t);for(let a=0;a<8;a++){let o=Wu(r,t,e,n,i)-s;if(Math.abs(o)<1e-10)break;let l=Z0(r,t,e,n,i);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Ln=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=zs(e,this.TimeBufferType),this.values=zs(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:zs(t.times,Array),values:zs(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),io(t.settings)&&(n.settings={inTangents:zs(t.settings.inTangents,Array),outTangents:zs(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Lo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Po(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Io(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Do(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Cr:e=this.InterpolantFactoryMethodDiscrete;break;case xo:e=this.InterpolantFactoryMethodLinear;break;case ao:e=this.InterpolantFactoryMethodSmooth;break;case Kc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ft("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Cr;case this.InterpolantFactoryMethodLinear:return xo;case this.InterpolantFactoryMethodSmooth:return ao;case this.InterpolantFactoryMethodBezier:return Kc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t;io(this.settings)&&(tu(this.settings.inTangents,t),tu(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;io(this.settings)&&(eu(this.settings.inTangents,t),eu(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(kt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(kt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){kt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){kt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&S0(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){kt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===ao,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],f=t[o+1];if(c!==f&&(o!==1||c!==t[0]))if(i)l=!0;else{let h=o*n,u=h-n,d=h+n;for(let p=0;p!==n;++p){let x=e[h+p];if(x!==e[u+p]||x!==e[d+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let h=o*n,u=a*n;for(let d=0;d!==n;++d)e[u+d]=e[h+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,io(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function tu(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]+=t}function eu(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]*=t}Ln.prototype.ValueTypeName="";Ln.prototype.TimeBufferType=Float32Array;Ln.prototype.ValueBufferType=Float32Array;Ln.prototype.DefaultInterpolation=xo;var Qi=class extends Ln{constructor(t,e,n){super(t,e,n)}};Qi.prototype.ValueTypeName="bool";Qi.prototype.ValueBufferType=Array;Qi.prototype.DefaultInterpolation=Cr;Qi.prototype.InterpolantFactoryMethodLinear=void 0;Qi.prototype.InterpolantFactoryMethodSmooth=void 0;var No=class extends Ln{constructor(t,e,n,i){super(t,e,n,i)}};No.prototype.ValueTypeName="color";var Fo=class extends Ln{constructor(t,e,n,i){super(t,e,n,i)}};Fo.prototype.ValueTypeName="number";var Oo=class extends ji{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let f=c+o;c!==f;c+=4)kn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Xr=class extends Ln{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Oo(this.times,this.values,this.getValueSize(),t)}};Xr.prototype.ValueTypeName="quaternion";Xr.prototype.InterpolantFactoryMethodSmooth=void 0;var ts=class extends Ln{constructor(t,e,n){super(t,e,n)}};ts.prototype.ValueTypeName="string";ts.prototype.ValueBufferType=Array;ts.prototype.DefaultInterpolation=Cr;ts.prototype.InterpolantFactoryMethodLinear=void 0;ts.prototype.InterpolantFactoryMethodSmooth=void 0;var Uo=class extends Ln{constructor(t,e,n,i){super(t,e,n,i)}};Uo.prototype.ValueTypeName="vector";var zo=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(f){o++,r===!1&&i.onStart!==void 0&&i.onStart(f,a,o),r=!0},this.itemEnd=function(f){a++,i.onProgress!==void 0&&i.onProgress(f,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(f){i.onError!==void 0&&i.onError(f)},this.resolveURL=function(f){return f=f.normalize("NFC"),l?l(f):f},this.setURLModifier=function(f){return l=f,this},this.addHandler=function(f,h){return c.push(f,h),this},this.removeHandler=function(f){let h=c.indexOf(f);return h!==-1&&c.splice(h,2),this},this.getHandler=function(f){for(let h=0,u=c.length;h<u;h+=2){let d=c[h],p=c[h+1];if(d.global&&(d.lastIndex=0),d.test(f))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Xu=new zo,Bo=class{constructor(t){this.manager=t!==void 0?t:Xu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Bo.DEFAULT_MATERIAL_NAME="__DEFAULT";var $s=class extends en{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new ft(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},qr=class extends $s{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(en.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ft(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Zc=new le,nu=new U,iu=new U,Yr=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Lt(512,512),this.mapType=dn,this.map=null,this.mapPass=null,this.matrix=new le,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ji,this._frameExtents=new Lt(1,1),this._viewportCount=1,this._viewports=[new de(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;nu.setFromMatrixPosition(t.matrixWorld),e.position.copy(nu),iu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(iu),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){Zc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Zc,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;t.coordinateSystem===Vs||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Zc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},so=new U,ro=new kn,ei=new U,Zr=class extends en{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new le,this.projectionMatrix=new le,this.projectionMatrixInverse=new le,this.coordinateSystem=Bn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(so,ro,ei),ei.x===1&&ei.y===1&&ei.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(so,ro,ei.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(so,ro,ei),ei.x===1&&ei.y===1&&ei.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(so,ro,ei.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},qi=new U,su=new Lt,ru=new Lt,je=class extends Zr{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=_o*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Tc*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return _o*2*Math.atan(Math.tan(Tc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(qi.x,qi.y).multiplyScalar(-t/qi.z),qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(qi.x,qi.y).multiplyScalar(-t/qi.z)}getViewSize(t,e){return this.getViewBounds(t,su,ru),e.subVectors(ru,su)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Tc*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var th=class extends Yr{constructor(){super(new je(90,1,.5,500)),this.isPointLightShadow=!0}},Kr=class extends $s{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new th}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},gs=class extends Zr{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=f*this.view.offsetY,l=o-f*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},eh=class extends Yr{constructor(){super(new gs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Jr=class extends $s{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(en.DEFAULT_UP),this.updateMatrix(),this.target=new en,this.shadow=new eh}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Bs=-90,ks=1,js=class extends en{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new je(Bs,ks,t,e);i.layers=this.layers,this.add(i);let r=new je(Bs,ks,t,e);r.layers=this.layers,this.add(r);let a=new je(Bs,ks,t,e);a.layers=this.layers,this.add(a);let o=new je(Bs,ks,t,e);o.layers=this.layers,this.add(o);let l=new je(Bs,ks,t,e);l.layers=this.layers,this.add(l);let c=new je(Bs,ks,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Bn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Vs)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,f]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,f),t.setRenderTarget(h,u,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},ko=class extends je{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},$r=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=J0.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function J0(){this._document.hidden===!1&&this.reset()}var wh="\\[\\]\\.:\\/",$0=new RegExp("["+wh+"]","g"),Eh="[^"+wh+"]",j0="[^"+wh.replace("\\.","")+"]",Q0=/((?:WC+[\/:])*)/.source.replace("WC",Eh),tp=/(WCOD+)?/.source.replace("WCOD",j0),ep=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Eh),np=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Eh),ip=new RegExp("^"+Q0+tp+ep+np+"$"),sp=["material","materials","bones","map"],nh=class{constructor(t,e,n){let i=n||Te.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Te=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace($0,"")}static parseTrackName(t){let e=ip.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);sp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ft("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){kt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){kt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let f=0;f<t.length;f++)if(t[f].name===c){c=f;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){kt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){kt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){kt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;kt("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Te.Composite=nh;Te.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Te.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Te.prototype.GetterByBindingType=[Te.prototype._getValue_direct,Te.prototype._getValue_array,Te.prototype._getValue_arrayElement,Te.prototype._getValue_toArray];Te.prototype.SetterByBindingTypeAndVersioning=[[Te.prototype._setValue_direct,Te.prototype._setValue_direct_setNeedsUpdate,Te.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_array,Te.prototype._setValue_array_setNeedsUpdate,Te.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_arrayElement,Te.prototype._setValue_arrayElement_setNeedsUpdate,Te.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_fromArray,Te.prototype._setValue_fromArray_setNeedsUpdate,Te.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var $_=new Float32Array(1);var Ph=class Ph{constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}};Ph.prototype.isMatrix2=!0;var ih=Ph;function Th(s,t,e,n){let i=rp(n);switch(e){case mh:return s*t;case ir:return s*t/i.components*i.byteLength;case Ko:return s*t/i.components*i.byteLength;case es:return s*t*2/i.components*i.byteLength;case Jo:return s*t*2/i.components*i.byteLength;case gh:return s*t*3/i.components*i.byteLength;case Jn:return s*t*4/i.components*i.byteLength;case $o:return s*t*4/i.components*i.byteLength;case aa:case oa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case la:case ca:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Qo:case el:return Math.max(s,16)*Math.max(t,8)/4;case jo:case tl:return Math.max(s,8)*Math.max(t,8)/2;case nl:case il:case rl:case al:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case sl:case ha:case ol:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ll:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case cl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case hl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case fl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case ul:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case dl:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case pl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case ml:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case gl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case xl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case _l:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case vl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case yl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Ml:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Sl:case bl:case wl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case El:case Tl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case fa:case Al:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function rp(s){switch(s){case dn:case fh:return{byteLength:1,components:1};case nr:case uh:case Ge:return{byteLength:2,components:1};case Yo:case Zo:return{byteLength:2,components:4};case Kn:case qo:case Gn:return{byteLength:4,components:1};case dh:case ph:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Ft("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function dd(){let s=null,t=!1,e=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function op(s){let t=new WeakMap;function e(o,l){let c=o.array,f=o.usage,h=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,f),o.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function n(o,l,c){let f=l.array,h=l.updateRanges;if(s.bindBuffer(c,o),h.length===0)s.bufferSubData(c,0,f);else{h.sort((d,p)=>d.start-p.start);let u=0;for(let d=1;d<h.length;d++){let p=h[u],x=h[d];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++u,h[u]=x)}h.length=u+1;for(let d=0,p=h.length;d<p;d++){let x=h[d];s.bufferSubData(c,x.start*f.BYTES_PER_ELEMENT,f,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let f=t.get(o);(!f||f.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var lp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,cp=`#ifdef USE_ALPHAHASH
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
#endif`,hp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,fp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,up=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,dp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,pp=`#ifdef USE_AOMAP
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
#endif`,mp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,gp=`#ifdef USE_BATCHING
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
#endif`,xp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,_p=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,vp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,yp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Mp=`#ifdef USE_IRIDESCENCE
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
#endif`,Sp=`#ifdef USE_BUMPMAP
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
#endif`,bp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,wp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ep=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Tp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ap=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Rp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Cp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Ip=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Pp=`#define PI 3.141592653589793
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
} // validated`,Lp=`vec3 transformedNormal = objectNormal;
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
#endif`,Dp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Np=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Fp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Op=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Up="gl_FragColor = linearToOutputTexel( gl_FragColor );",zp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Bp=`#ifdef USE_ENVMAP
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
#endif`,kp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Gp=`#ifdef USE_ENVMAP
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
#endif`,Hp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Vp=`#ifdef USE_ENVMAP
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
#endif`,Wp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Xp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,qp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Yp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Zp=`#ifdef USE_GRADIENTMAP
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
}`,Kp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Jp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,$p=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,jp=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Qp=`#ifdef USE_ENVMAP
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
#endif`,tm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,em=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,nm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,im=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,sm=`PhysicalMaterial material;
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
#endif`,rm=`uniform sampler2D dfgLUT;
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
}`,am=`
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
#endif`,om=`#if defined( RE_IndirectDiffuse )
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
#endif`,lm=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,cm=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,hm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,fm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,um=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,pm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,mm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,gm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,xm=`#if defined( USE_POINTS_UV )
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
#endif`,_m=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,vm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,ym=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Mm=`#if defined( USE_MORPHCOLORS )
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
#endif`,Sm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bm=`#ifdef USE_MORPHTARGETS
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
#endif`,wm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Em=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Tm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Am=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Rm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Cm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Im=`#ifdef USE_NORMALMAP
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
#endif`,Pm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Lm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Dm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Nm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Fm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Om=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Um=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,zm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Bm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,km=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Gm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Hm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Vm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Wm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Xm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,qm=`float getShadowMask() {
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
}`,Ym=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Zm=`#ifdef USE_SKINNING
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
#endif`,Km=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Jm=`#ifdef USE_SKINNING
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
#endif`,$m=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,jm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Qm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,eg=`#ifdef USE_TRANSMISSION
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
#endif`,ng=`#ifdef USE_TRANSMISSION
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
#endif`,ig=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,sg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,rg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ag=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,og=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,lg=`uniform sampler2D t2D;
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
}`,cg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hg=`uniform float backgroundBlurriness;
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
}`,fg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ug=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dg=`#include <common>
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
}`,pg=`#if DEPTH_PACKING == 3200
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
}`,mg=`#define DISTANCE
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
}`,gg=`#define DISTANCE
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
}`,xg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,_g=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vg=`uniform float scale;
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
}`,yg=`uniform vec3 diffuse;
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
}`,Mg=`#include <common>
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
}`,Sg=`uniform vec3 diffuse;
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
}`,bg=`#define LAMBERT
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
}`,wg=`#define LAMBERT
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
}`,Eg=`#define MATCAP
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
}`,Tg=`#define MATCAP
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
}`,Ag=`#define NORMAL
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
}`,Rg=`#define NORMAL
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
}`,Cg=`#define PHONG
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
}`,Ig=`#define PHONG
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
}`,Pg=`#define STANDARD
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
}`,Lg=`#define STANDARD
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
}`,Dg=`#define TOON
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
}`,Ng=`#define TOON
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
}`,Fg=`uniform float size;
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
}`,Og=`uniform vec3 diffuse;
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
}`,Ug=`#include <common>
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
}`,zg=`uniform vec3 color;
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
}`,Bg=`uniform float rotation;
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
}`,kg=`uniform vec3 diffuse;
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
}`,Kt={alphahash_fragment:lp,alphahash_pars_fragment:cp,alphamap_fragment:hp,alphamap_pars_fragment:fp,alphatest_fragment:up,alphatest_pars_fragment:dp,aomap_fragment:pp,aomap_pars_fragment:mp,batching_pars_vertex:gp,batching_vertex:xp,begin_vertex:_p,beginnormal_vertex:vp,bsdfs:yp,iridescence_fragment:Mp,bumpmap_pars_fragment:Sp,clipping_planes_fragment:bp,clipping_planes_pars_fragment:wp,clipping_planes_pars_vertex:Ep,clipping_planes_vertex:Tp,color_fragment:Ap,color_pars_fragment:Rp,color_pars_vertex:Cp,color_vertex:Ip,common:Pp,defaultnormal_vertex:Lp,displacementmap_pars_vertex:Dp,displacementmap_vertex:Np,emissivemap_fragment:Fp,emissivemap_pars_fragment:Op,colorspace_fragment:Up,colorspace_pars_fragment:zp,envmap_fragment:Bp,envmap_common_pars_fragment:kp,envmap_pars_fragment:Gp,envmap_pars_vertex:Hp,envmap_physical_pars_fragment:Qp,envmap_vertex:Vp,fog_vertex:Wp,fog_pars_vertex:Xp,fog_fragment:qp,fog_pars_fragment:Yp,gradientmap_pars_fragment:Zp,lightmap_pars_fragment:Kp,lights_lambert_fragment:Jp,lights_lambert_pars_fragment:$p,lights_pars_begin:jp,lights_toon_fragment:tm,lights_toon_pars_fragment:em,lights_phong_fragment:nm,lights_phong_pars_fragment:im,lights_physical_fragment:sm,lights_physical_pars_fragment:rm,lights_fragment_begin:am,lights_fragment_maps:om,lights_fragment_end:lm,lightprobes_pars_fragment:cm,logdepthbuf_fragment:hm,logdepthbuf_pars_fragment:fm,logdepthbuf_pars_vertex:um,logdepthbuf_vertex:dm,map_fragment:pm,map_pars_fragment:mm,map_particle_fragment:gm,map_particle_pars_fragment:xm,metalnessmap_fragment:_m,metalnessmap_pars_fragment:vm,morphinstance_vertex:ym,morphcolor_vertex:Mm,morphnormal_vertex:Sm,morphtarget_pars_vertex:bm,morphtarget_vertex:wm,normal_fragment_begin:Em,normal_fragment_maps:Tm,normal_pars_fragment:Am,normal_pars_vertex:Rm,normal_vertex:Cm,normalmap_pars_fragment:Im,clearcoat_normal_fragment_begin:Pm,clearcoat_normal_fragment_maps:Lm,clearcoat_pars_fragment:Dm,iridescence_pars_fragment:Nm,opaque_fragment:Fm,packing:Om,premultiplied_alpha_fragment:Um,project_vertex:zm,dithering_fragment:Bm,dithering_pars_fragment:km,roughnessmap_fragment:Gm,roughnessmap_pars_fragment:Hm,shadowmap_pars_fragment:Vm,shadowmap_pars_vertex:Wm,shadowmap_vertex:Xm,shadowmask_pars_fragment:qm,skinbase_vertex:Ym,skinning_pars_vertex:Zm,skinning_vertex:Km,skinnormal_vertex:Jm,specularmap_fragment:$m,specularmap_pars_fragment:jm,tonemapping_fragment:Qm,tonemapping_pars_fragment:tg,transmission_fragment:eg,transmission_pars_fragment:ng,uv_pars_fragment:ig,uv_pars_vertex:sg,uv_vertex:rg,worldpos_vertex:ag,background_vert:og,background_frag:lg,backgroundCube_vert:cg,backgroundCube_frag:hg,cube_vert:fg,cube_frag:ug,depth_vert:dg,depth_frag:pg,distance_vert:mg,distance_frag:gg,equirect_vert:xg,equirect_frag:_g,linedashed_vert:vg,linedashed_frag:yg,meshbasic_vert:Mg,meshbasic_frag:Sg,meshlambert_vert:bg,meshlambert_frag:wg,meshmatcap_vert:Eg,meshmatcap_frag:Tg,meshnormal_vert:Ag,meshnormal_frag:Rg,meshphong_vert:Cg,meshphong_frag:Ig,meshphysical_vert:Pg,meshphysical_frag:Lg,meshtoon_vert:Dg,meshtoon_frag:Ng,points_vert:Fg,points_frag:Og,shadow_vert:Ug,shadow_frag:zg,sprite_vert:Bg,sprite_frag:kg},gt={common:{diffuse:{value:new ft(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new Lt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ft(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new ft(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new ft(16777215)},opacity:{value:1},center:{value:new Lt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},hi={basic:{uniforms:pn([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.fog]),vertexShader:Kt.meshbasic_vert,fragmentShader:Kt.meshbasic_frag},lambert:{uniforms:pn([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new ft(0)},envMapIntensity:{value:1}}]),vertexShader:Kt.meshlambert_vert,fragmentShader:Kt.meshlambert_frag},phong:{uniforms:pn([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new ft(0)},specular:{value:new ft(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Kt.meshphong_vert,fragmentShader:Kt.meshphong_frag},standard:{uniforms:pn([gt.common,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.roughnessmap,gt.metalnessmap,gt.fog,gt.lights,{emissive:{value:new ft(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag},toon:{uniforms:pn([gt.common,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.gradientmap,gt.fog,gt.lights,{emissive:{value:new ft(0)}}]),vertexShader:Kt.meshtoon_vert,fragmentShader:Kt.meshtoon_frag},matcap:{uniforms:pn([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,{matcap:{value:null}}]),vertexShader:Kt.meshmatcap_vert,fragmentShader:Kt.meshmatcap_frag},points:{uniforms:pn([gt.points,gt.fog]),vertexShader:Kt.points_vert,fragmentShader:Kt.points_frag},dashed:{uniforms:pn([gt.common,gt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Kt.linedashed_vert,fragmentShader:Kt.linedashed_frag},depth:{uniforms:pn([gt.common,gt.displacementmap]),vertexShader:Kt.depth_vert,fragmentShader:Kt.depth_frag},normal:{uniforms:pn([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,{opacity:{value:1}}]),vertexShader:Kt.meshnormal_vert,fragmentShader:Kt.meshnormal_frag},sprite:{uniforms:pn([gt.sprite,gt.fog]),vertexShader:Kt.sprite_vert,fragmentShader:Kt.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Kt.background_vert,fragmentShader:Kt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:Kt.backgroundCube_vert,fragmentShader:Kt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Kt.cube_vert,fragmentShader:Kt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Kt.equirect_vert,fragmentShader:Kt.equirect_frag},distance:{uniforms:pn([gt.common,gt.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Kt.distance_vert,fragmentShader:Kt.distance_frag},shadow:{uniforms:pn([gt.lights,gt.fog,{color:{value:new ft(0)},opacity:{value:1}}]),vertexShader:Kt.shadow_vert,fragmentShader:Kt.shadow_frag}};hi.physical={uniforms:pn([hi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new Lt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Gt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new ft(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new Lt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new ft(0)},specularColor:{value:new ft(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new Lt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag};var Cl={r:0,b:0,g:0},Gg=new le,pd=new Gt;pd.set(-1,0,0,0,1,0,0,0,1);function Hg(s,t,e,n,i,r){let a=new ft(0),o=i===!0?0:1,l,c,f=null,h=0,u=null;function d(_){let v=_.isScene===!0?_.background:null;if(v&&v.isTexture){let y=_.backgroundBlurriness>0;v=t.get(v,y)}return v}function p(_){let v=!1,y=d(_);y===null?g(a,o):y&&y.isColor&&(g(y,1),v=!0);let S=s.xr.getEnvironmentBlendMode();S==="additive"?e.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||v)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(_,v){let y=d(v);y&&y.isCubeTexture?(c===void 0&&(c=new pe(new $i(1,1,1),new me({name:"BackgroundCubeMaterial",uniforms:Ms(hi.backgroundCube.uniforms),vertexShader:hi.backgroundCube.vertexShader,fragmentShader:hi.backgroundCube.fragmentShader,side:on,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,w,M){this.matrixWorld.copyPosition(M.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Gg.makeRotationFromEuler(v.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(pd),c.material.toneMapped=Jt.getTransfer(y.colorSpace)!==ce,(f!==y||h!==y.version||u!==s.toneMapping)&&(c.material.needsUpdate=!0,f=y,h=y.version,u=s.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new pe(new Ci(2,2),new me({name:"BackgroundMaterial",uniforms:Ms(hi.background.uniforms),vertexShader:hi.background.vertexShader,fragmentShader:hi.background.fragmentShader,side:Zn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=Jt.getTransfer(y.colorSpace)!==ce,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(f!==y||h!==y.version||u!==s.toneMapping)&&(l.material.needsUpdate=!0,f=y,h=y.version,u=s.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null))}function g(_,v){_.getRGB(Cl,bh(s)),e.buffers.color.setClear(Cl.r,Cl.g,Cl.b,v,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,v=1){a.set(_),o=v,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(_){o=_,g(a,o)},render:p,addToRenderList:x,dispose:m}}function Vg(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null),r=i,a=!1;function o(I,N,B,C,G){let q=!1,k=h(I,C,B,N);r!==k&&(r=k,c(r.object)),q=d(I,C,B,G),q&&p(I,C,B,G),G!==null&&t.update(G,s.ELEMENT_ARRAY_BUFFER),(q||a)&&(a=!1,y(I,N,B,C),G!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(G).buffer))}function l(){return s.createVertexArray()}function c(I){return s.bindVertexArray(I)}function f(I){return s.deleteVertexArray(I)}function h(I,N,B,C){let G=C.wireframe===!0,q=n[N.id];q===void 0&&(q={},n[N.id]=q);let k=I.isInstancedMesh===!0?I.id:0,Y=q[k];Y===void 0&&(Y={},q[k]=Y);let X=Y[B.id];X===void 0&&(X={},Y[B.id]=X);let tt=X[G];return tt===void 0&&(tt=u(l()),X[G]=tt),tt}function u(I){let N=[],B=[],C=[];for(let G=0;G<e;G++)N[G]=0,B[G]=0,C[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:B,attributeDivisors:C,object:I,attributes:{},index:null}}function d(I,N,B,C){let G=r.attributes,q=N.attributes,k=0,Y=B.getAttributes();for(let X in Y)if(Y[X].location>=0){let nt=G[X],yt=q[X];if(yt===void 0&&(X==="instanceMatrix"&&I.instanceMatrix&&(yt=I.instanceMatrix),X==="instanceColor"&&I.instanceColor&&(yt=I.instanceColor)),nt===void 0||nt.attribute!==yt||yt&&nt.data!==yt.data)return!0;k++}return r.attributesNum!==k||r.index!==C}function p(I,N,B,C){let G={},q=N.attributes,k=0,Y=B.getAttributes();for(let X in Y)if(Y[X].location>=0){let nt=q[X];nt===void 0&&(X==="instanceMatrix"&&I.instanceMatrix&&(nt=I.instanceMatrix),X==="instanceColor"&&I.instanceColor&&(nt=I.instanceColor));let yt={};yt.attribute=nt,nt&&nt.data&&(yt.data=nt.data),G[X]=yt,k++}r.attributes=G,r.attributesNum=k,r.index=C}function x(){let I=r.newAttributes;for(let N=0,B=I.length;N<B;N++)I[N]=0}function g(I){m(I,0)}function m(I,N){let B=r.newAttributes,C=r.enabledAttributes,G=r.attributeDivisors;B[I]=1,C[I]===0&&(s.enableVertexAttribArray(I),C[I]=1),G[I]!==N&&(s.vertexAttribDivisor(I,N),G[I]=N)}function _(){let I=r.newAttributes,N=r.enabledAttributes;for(let B=0,C=N.length;B<C;B++)N[B]!==I[B]&&(s.disableVertexAttribArray(B),N[B]=0)}function v(I,N,B,C,G,q,k){k===!0?s.vertexAttribIPointer(I,N,B,G,q):s.vertexAttribPointer(I,N,B,C,G,q)}function y(I,N,B,C){x();let G=C.attributes,q=B.getAttributes(),k=N.defaultAttributeValues;for(let Y in q){let X=q[Y];if(X.location>=0){let tt=G[Y];if(tt===void 0&&(Y==="instanceMatrix"&&I.instanceMatrix&&(tt=I.instanceMatrix),Y==="instanceColor"&&I.instanceColor&&(tt=I.instanceColor)),tt!==void 0){let nt=tt.normalized,yt=tt.itemSize,Wt=t.get(tt);if(Wt===void 0)continue;let j=Wt.buffer,xt=Wt.type,bt=Wt.bytesPerElement,Dt=xt===s.INT||xt===s.UNSIGNED_INT||tt.gpuType===qo;if(tt.isInterleavedBufferAttribute){let _t=tt.data,qt=_t.isInterleavedBuffer===!0?_t.stride:_t.itemSize,Ue=tt.offset;if(_t.isInstancedInterleavedBuffer||_t.isInstancedBufferAttribute){for(let Ot=0;Ot<X.locationSize;Ot++)m(X.location+Ot,_t.meshPerAttribute);I.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=_t.meshPerAttribute*_t.count)}else for(let Ot=0;Ot<X.locationSize;Ot++)g(X.location+Ot);s.bindBuffer(s.ARRAY_BUFFER,j);for(let Ot=0;Ot<X.locationSize;Ot++)v(X.location+Ot,yt/X.locationSize,xt,nt,qt*bt,(Ue+yt/X.locationSize*Ot)*bt,Dt)}else{if(tt.isInstancedBufferAttribute){for(let _t=0;_t<X.locationSize;_t++)m(X.location+_t,tt.meshPerAttribute);I.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let _t=0;_t<X.locationSize;_t++)g(X.location+_t);s.bindBuffer(s.ARRAY_BUFFER,j);for(let _t=0;_t<X.locationSize;_t++)v(X.location+_t,yt/X.locationSize,xt,nt,yt*bt,yt/X.locationSize*_t*bt,Dt)}}else if(k!==void 0){let nt=k[Y];if(nt!==void 0)switch(nt.length){case 2:s.vertexAttrib2fv(X.location,nt);break;case 3:s.vertexAttrib3fv(X.location,nt);break;case 4:s.vertexAttrib4fv(X.location,nt);break;default:s.vertexAttrib1fv(X.location,nt)}}}}_()}function S(){L();for(let I in n){let N=n[I];for(let B in N){let C=N[B];for(let G in C){let q=C[G];for(let k in q)f(q[k].object),delete q[k];delete C[G]}}delete n[I]}}function w(I){if(n[I.id]===void 0)return;let N=n[I.id];for(let B in N){let C=N[B];for(let G in C){let q=C[G];for(let k in q)f(q[k].object),delete q[k];delete C[G]}}delete n[I.id]}function M(I){for(let N in n){let B=n[N];for(let C in B){let G=B[C];if(G[I.id]===void 0)continue;let q=G[I.id];for(let k in q)f(q[k].object),delete q[k];delete G[I.id]}}}function b(I){for(let N in n){let B=n[N],C=I.isInstancedMesh===!0?I.id:0,G=B[C];if(G!==void 0){for(let q in G){let k=G[q];for(let Y in k)f(k[Y].object),delete k[Y];delete G[q]}delete B[C],Object.keys(B).length===0&&delete n[N]}}}function L(){R(),a=!0,r!==i&&(r=i,c(r.object))}function R(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:L,resetDefaultState:R,dispose:S,releaseStatesOfGeometry:w,releaseStatesOfObject:b,releaseStatesOfProgram:M,initAttributes:x,enableAttribute:g,disableUnusedAttributes:_}}function Wg(s,t,e){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,f){f!==0&&(s.drawArraysInstanced(n,l,c,f),e.update(c,n,f))}function o(l,c,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,f);let u=0;for(let d=0;d<f;d++)u+=c[d];e.update(u,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Xg(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let M=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(M.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(M){return!(M!==Jn&&n.convert(M)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(M){let b=M===Ge&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(M!==dn&&M!==Gn&&!b&&n.convert(M)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(M){if(M==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";M="mediump"}return M==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",f=l(c);f!==c&&(Ft("WebGLRenderer:",c,"not supported, using",f,"instead."),c=f);let h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&h===!1;e.reversedDepthBuffer===!0&&h===!1&&Ft("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&h===!0&&Ft("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),_=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),v=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),S=s.getParameter(s.MAX_SAMPLES),w=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:h,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:_,maxVaryings:v,maxFragmentUniforms:y,maxSamples:S,samples:w}}function qg(s){let t=this,e=null,n=0,i=!1,r=!1,a=new Pn,o=new Gt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){let d=h.length!==0||u||n!==0||i;return i=u,n=h.length,d},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){e=f(h,u,0)},this.setState=function(h,u,d){let p=h.clippingPlanes,x=h.clipIntersection,g=h.clipShadows,m=s.get(h);if(!i||p===null||p.length===0||r&&!g)r?f(null):c();else{let _=r?0:n,v=_*4,y=m.clippingState||null;l.value=y,y=f(p,u,v,d);for(let S=0;S!==v;++S)y[S]=e[S];m.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function f(h,u,d,p){let x=h!==null?h.length:0,g=null;if(x!==0){if(g=l.value,p!==!0||g===null){let m=d+x*4,_=u.matrixWorldInverse;o.getNormalMatrix(_),(g===null||g.length<m)&&(g=new Float32Array(m));for(let v=0,y=d;v!==x;++v,y+=4)a.copy(h[v]).applyMatrix4(_,o),a.normal.toArray(g,y),g[y+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}var ma=class extends Fe{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Br(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new $i(5,5,5),r=new me({name:"CubemapFromEquirect",uniforms:Ms(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:on,blending:Ii});r.uniforms.tEquirect.value=e;let a=new pe(i,r),o=e.minFilter;return e.minFilter===wn&&(e.minFilter=Oe),new js(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}},qu=256,Yg=3,Zg=20,md=256,gd=16,Kg=3,Jg=new U,$g=new ft,rr=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new js(1,10,null),this._boxMesh=new pe(new $i(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){let{size:a=256,position:o=Jg}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),f=this._getSourceTarget(!0);e>0&&(f.texture.mipmapsAutoUpdate=!1);let h=l.autoClear,u=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor($g));let g=new js(n,i,f);return g.position.copy(o),g.update(l,t),l.autoClear=h,l.autoClearColor=u,l.autoClearDepth=d,l.autoClearStencil=p,t.background=x,e>0&&(f.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ku(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Zu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(qu,Hu(t))}_fromTexture(t,e){t.mapping===vs||t.mapping===er?this._setSize(t.image.length===0?qu:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Yu(t,!1,!1),n=Math.log2(t)-Yg;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Yu(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===vs||t.mapping===er?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ku()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Zu()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=jg(),this._integrationMaterial=Qg());let e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/gd);for(let a=0;a<=n;a++){let o=s.lodToRoughness(a,n);if(a>n-Kg)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(md*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=l,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=tx());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._renderCube(t,0,n),i.envMap.value=t.texture,this._renderCube(r,0,n)}};function Yu(s,t,e){return new ma(s,{minFilter:wn,generateMipmaps:t,type:Ge,colorSpace:Ir,depthBuffer:e})}function ga(s,t,e){return new me({name:s,uniforms:t,vertexShader:Kt.cube_vert,fragmentShader:e,side:on,blending:Ii,depthTest:!1,depthWrite:!1})}function jg(){return ga("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${md}u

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
	`)}function Qg(){return ga("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:gd}},`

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
	`)}function tx(){return ga("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Zg}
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
	`)}function Zu(){return ga("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Ku(){return ga("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function ex(s){let t=new WeakMap,e=new WeakMap,n=null;function i(u,d=!1){return u==null?null:d?a(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===Vo||d===Wo)if(t.has(u)){let p=t.get(u).texture;return o(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let x=new ma(p.height);return x.fromEquirectangularTexture(s,u),t.set(u,x),u.addEventListener("dispose",c),o(x.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let d=u.mapping,p=d===Vo||d===Wo,x=d===vs||d===er;if(p||x){let g=e.get(u),m=g!==void 0?g.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return n===null&&(n=new rr(s)),g=p?n.fromEquirectangular(u,g):n.fromCubemap(u,g),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),g.texture;if(g!==void 0)return g.texture;{let _=u.image;return p&&_&&_.height>0||x&&_&&l(_)?(n===null&&(n=new rr(s)),g=p?n.fromEquirectangular(u):n.fromCubemap(u),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),u.addEventListener("dispose",f),g.texture):null}}}return u}function o(u,d){return d===Vo?u.mapping=vs:d===Wo&&(u.mapping=er),u}function l(u){let d=0,p=6;for(let x=0;x<p;x++)u[x]!==void 0&&d++;return d===p}function c(u){let d=u.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function f(u){let d=u.target;d.removeEventListener("dispose",f);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function h(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:h}}function nx(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&Rr("WebGLRenderer: "+n+" extension not supported."),i}}}function ix(s,t,e,n){let i={},r=new WeakMap,a=new FinalizationRegistry(p=>delete i[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let g in p.attributes)t.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete i[p.id],a.unregister(p);let x=r.get(p);x&&(t.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return i[x.id]!==void 0||(x.addEventListener("dispose",o),i[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function f(p){let x=p.attributes;for(let g in x)t.update(x[g],s.ARRAY_BUFFER)}function h(p){let x=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let _=x!==null?x.array.length:g.array.length/3-1,v=g.count>=65535?Or:Fr,y=new v(Math.ceil(_/3)*6,1),S=y.array;if(x!==null){let M=x.array;m=x.version;for(let b=0,L=0;b<_;b+=3){let R=M[b+0],I=M[b+1],N=M[b+2];S[L++]=R,S[L++]=I,S[L++]=I,S[L++]=N,S[L++]=N,S[L++]=R}}else{m=g.version;for(let M=0,b=0;M<_;M+=3){let L=M+0,R=M+1,I=M+2;S[b++]=L,S[b++]=R,S[b++]=R,S[b++]=I,S[b++]=I,S[b++]=L}}y.version=m;let w=r.get(p);w&&t.remove(w),r.set(p,y)}function u(p){let x=r.get(p);if(x){let g=p.index;g!==null&&x.version<g.version&&h(p)}else h(p);return r.get(p)}function d(){for(let p in i){let x=i[p].deref();x!==void 0&&l(x)}}return{get:c,update:f,getWireframeAttribute:u,dispose:d}}function sx(s,t,e){let n;function i(h){n=h}let r,a;function o(h){r=h.type,a=h.bytesPerElement}function l(h,u){s.drawElements(n,u,r,h*a),e.update(u,n,1)}function c(h,u,d){d!==0&&(s.drawElementsInstanced(n,u,r,h*a,d),e.update(u,n,d))}function f(h,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,h,0,d);let x=0;for(let g=0;g<d;g++)x+=u[g];e.update(x,n,1)}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=f}function rx(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:kt("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function ax(s,t,e){let n=new WeakMap,i=new de;function r(a,o,l){let c=a.morphTargetInfluences,f=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=f!==void 0?f.length:0,u=n.get(o);if(u===void 0||u.count!==h){let L=function(){M.dispose(),n.delete(o),o.removeEventListener("dispose",L)};u!==void 0&&u.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],v=0;d===!0&&(v=1),p===!0&&(v=2),x===!0&&(v=3);let y=o.attributes.position.count*v,S=1;y>t.maxTextureSize&&(S=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let w=new Float32Array(y*S*4*h),M=new Zi(w,y,S,h);M.type=Gn,M.needsUpdate=!0;let b=v*4;for(let R=0;R<h;R++){let I=g[R],N=m[R],B=_[R],C=y*S*4*R;for(let G=0;G<I.count;G++){let q=G*b;d===!0&&(i.fromBufferAttribute(I,G),w[C+q+0]=i.x,w[C+q+1]=i.y,w[C+q+2]=i.z,w[C+q+3]=0),p===!0&&(i.fromBufferAttribute(N,G),w[C+q+4]=i.x,w[C+q+5]=i.y,w[C+q+6]=i.z,w[C+q+7]=0),x===!0&&(i.fromBufferAttribute(B,G),w[C+q+8]=i.x,w[C+q+9]=i.y,w[C+q+10]=i.z,w[C+q+11]=B.itemSize===4?i.w:1)}}u={count:h,texture:M,size:new Lt(y,S)},n.set(o,u),o.addEventListener("dispose",L)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let p=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function ox(s,t,e,n,i){let r=new WeakMap;function a(c){let f=i.render.frame,h=c.geometry,u=t.get(c,h);if(r.get(u)!==f&&(t.update(u),r.set(u,f)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==f&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,f))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==f&&(d.update(),r.set(d,f))}return u}function o(){r=new WeakMap}function l(c){let f=c.target;f.removeEventListener("dispose",l),n.releaseStatesOfObject(f),e.remove(f.instanceMatrix),f.instanceColor!==null&&e.remove(f.instanceColor)}return{update:a,dispose:o}}var lx={[Qr]:"LINEAR_TONE_MAPPING",[ta]:"REINHARD_TONE_MAPPING",[ea]:"CINEON_TONE_MAPPING",[_s]:"ACES_FILMIC_TONE_MAPPING",[ia]:"AGX_TONE_MAPPING",[sa]:"NEUTRAL_TONE_MAPPING",[na]:"CUSTOM_TONE_MAPPING"};function cx(s,t,e,n,i,r){let a=new Fe(t,e,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,f=new we;f.setAttribute("position",new jt([-1,3,0,-1,-1,0,3,-1,0],3)),f.setAttribute("uv",new jt([0,2,0,0,2,0],2));let h=new Js({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new pe(f,h),d=new gs(-1,1,1,-1,0,1),p=null,x=null,g=!1,m,_=null,v=[],y=!1;this.setSize=function(S,w){a.setSize(S,w),o!==null&&o.setSize(S,w),l!==null&&l.setSize(S,w);for(let M=0;M<v.length;M++){let b=v[M];b.setSize&&b.setSize(S,w)}},this.setEffects=function(S){v=S,y=v.length>0&&v[0].isRenderPass===!0;let w=a.width,M=a.height;v.length>0&&o===null&&(o=new Fe(w,M,{type:Ge,depthBuffer:!1,stencilBuffer:!1}),l=new Fe(w,M,{type:Ge,depthBuffer:!1,stencilBuffer:!1}));let b=i===!0&&v.some(L=>L.needsDepthTexture===!0);b!==(a.depthTexture!==null)&&(b===!0&&c===null&&(c=new Ri(w,M),r===!0&&(c.format=Li,c.type=ys)),a.dispose(),a.depthTexture=b?c:null,a.resolveDepthBuffer=b,a.storeMultisampledDepthBuffer=b);for(let L=0;L<v.length;L++){let R=v[L];R.setSize&&R.setSize(w,M),b&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(c)}},this.begin=function(S,w){if(g||S.toneMapping===li&&v.length===0)return!1;if(_=w,w!==null){let M=w.width,b=w.height;(a.width!==M||a.height!==b)&&this.setSize(M,b)}return y===!1&&S.setRenderTarget(a),m=S.toneMapping,S.toneMapping=li,!0},this.hasRenderPass=function(){return y},this.end=function(S,w){S.toneMapping=m,g=!0;let M=a,b=o;for(let L=0;L<v.length;L++){let R=v[L];R.enabled!==!1&&(R.render(S,b,M,w),R.needsSwap!==!1&&(M=b,b=b===o?l:o))}if(p!==S.outputColorSpace||x!==S.toneMapping){p=S.outputColorSpace,x=S.toneMapping,h.defines={},Jt.getTransfer(p)===ce&&(h.defines.SRGB_TRANSFER="");let L=lx[x];L&&(h.defines[L]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=M.texture,S.setRenderTarget(_),S.render(u,d),_=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),f.dispose(),h.dispose()}}var xd=new xn,_d=new Ri(1,1),vd=new Gr(1),yd=new Zi,Md=new Mo,Sd=new Br,Ju=[],$u=[],ju=new Float32Array(16),Qu=new Float32Array(9),td=new Float32Array(4);function ar(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=Ju[i];if(r===void 0&&(r=new Float32Array(i),Ju[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Xe(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function qe(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Ll(s,t){let e=$u[t];e===void 0&&(e=new Int32Array(t),$u[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function hx(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function fx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;s.uniform2fv(this.addr,t),qe(e,t)}}function ux(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Xe(e,t))return;s.uniform3fv(this.addr,t),qe(e,t)}}function dx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;s.uniform4fv(this.addr,t),qe(e,t)}}function px(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Xe(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),qe(e,t)}else{if(Xe(e,n))return;td.set(n),s.uniformMatrix2fv(this.addr,!1,td),qe(e,n)}}function mx(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Xe(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),qe(e,t)}else{if(Xe(e,n))return;Qu.set(n),s.uniformMatrix3fv(this.addr,!1,Qu),qe(e,n)}}function gx(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Xe(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),qe(e,t)}else{if(Xe(e,n))return;ju.set(n),s.uniformMatrix4fv(this.addr,!1,ju),qe(e,n)}}function xx(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function _x(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;s.uniform2iv(this.addr,t),qe(e,t)}}function vx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Xe(e,t))return;s.uniform3iv(this.addr,t),qe(e,t)}}function yx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;s.uniform4iv(this.addr,t),qe(e,t)}}function Mx(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Sx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;s.uniform2uiv(this.addr,t),qe(e,t)}}function bx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Xe(e,t))return;s.uniform3uiv(this.addr,t),qe(e,t)}}function wx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;s.uniform4uiv(this.addr,t),qe(e,t)}}function Dl(s){return s.version===0&&(s.compareFunction=vh,s.needsUpdate=!0),s}function Ex(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=Dl(_d):r=xd,e.setTexture2D(t||r,i)}function Tx(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Md,i)}function Ax(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Dl(vd):r=Sd,e.setTextureCube(t||r,i)}function Rx(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||yd,i)}function Cx(s){switch(s){case 5126:return hx;case 35664:return fx;case 35665:return ux;case 35666:return dx;case 35674:return px;case 35675:return mx;case 35676:return gx;case 5124:case 35670:return xx;case 35667:case 35671:return _x;case 35668:case 35672:return vx;case 35669:case 35673:return yx;case 5125:return Mx;case 36294:return Sx;case 36295:return bx;case 36296:return wx;case 35678:case 36198:case 36298:case 36306:case 35682:return Ex;case 35679:case 36299:case 36307:return Tx;case 35680:case 36300:case 36308:case 36293:return Ax;case 36289:case 36303:case 36311:case 36292:return Rx}}function Ix(s,t){s.uniform1fv(this.addr,t)}function Px(s,t){let e=ar(t,this.size,2);s.uniform2fv(this.addr,e)}function Lx(s,t){let e=ar(t,this.size,3);s.uniform3fv(this.addr,e)}function Dx(s,t){let e=ar(t,this.size,4);s.uniform4fv(this.addr,e)}function Nx(s,t){let e=ar(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Fx(s,t){let e=ar(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Ox(s,t){let e=ar(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Ux(s,t){s.uniform1iv(this.addr,t)}function zx(s,t){s.uniform2iv(this.addr,t)}function Bx(s,t){s.uniform3iv(this.addr,t)}function kx(s,t){s.uniform4iv(this.addr,t)}function Gx(s,t){s.uniform1uiv(this.addr,t)}function Hx(s,t){s.uniform2uiv(this.addr,t)}function Vx(s,t){s.uniform3uiv(this.addr,t)}function Wx(s,t){s.uniform4uiv(this.addr,t)}function Xx(s,t,e){let n=this.cache,i=t.length,r=Ll(e,i);Xe(n,r)||(s.uniform1iv(this.addr,r),qe(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=Dl(_d):a=xd;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function qx(s,t,e){let n=this.cache,i=t.length,r=Ll(e,i);Xe(n,r)||(s.uniform1iv(this.addr,r),qe(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||Md,r[a])}function Yx(s,t,e){let n=this.cache,i=t.length,r=Ll(e,i);Xe(n,r)||(s.uniform1iv(this.addr,r),qe(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=Dl(vd):a=Sd;for(let o=0;o!==i;++o)e.setTextureCube(t[o]||a,r[o])}function Zx(s,t,e){let n=this.cache,i=t.length,r=Ll(e,i);Xe(n,r)||(s.uniform1iv(this.addr,r),qe(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||yd,r[a])}function Kx(s){switch(s){case 5126:return Ix;case 35664:return Px;case 35665:return Lx;case 35666:return Dx;case 35674:return Nx;case 35675:return Fx;case 35676:return Ox;case 5124:case 35670:return Ux;case 35667:case 35671:return zx;case 35668:case 35672:return Bx;case 35669:case 35673:return kx;case 5125:return Gx;case 36294:return Hx;case 36295:return Vx;case 36296:return Wx;case 35678:case 36198:case 36298:case 36306:case 35682:return Xx;case 35679:case 36299:case 36307:return qx;case 35680:case 36300:case 36308:case 36293:return Yx;case 36289:case 36303:case 36311:case 36292:return Zx}}var Nh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Cx(e.type)}},Fh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Kx(e.type)}},Oh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},Lh=/(\w+)(\])?(\[|\.)?/g;function ed(s,t){s.seq.push(t),s.map[t.id]=t}function Jx(s,t,e){let n=s.name,i=n.length;for(Lh.lastIndex=0;;){let r=Lh.exec(n),a=Lh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){ed(e,c===void 0?new Nh(o,s,t):new Fh(o,s,t));break}else{let h=e.map[o];h===void 0&&(h=new Oh(o),ed(e,h)),e=h}}}var sr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Jx(o,l,this)}let i=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function nd(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var $x=37297,jx=0;function Qx(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var id=new Gt;function t1(s){Jt._getMatrix(id,Jt.workingColorSpace,s);let t=`mat3( ${id.elements.map(e=>e.toFixed(4))} )`;switch(Jt.getTransfer(s)){case Pr:return[t,"LinearTransferOETF"];case ce:return[t,"sRGBTransferOETF"];default:return Ft("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function sd(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Qx(s.getShaderSource(t),o)}else return r}function e1(s,t){let e=t1(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var n1={[Qr]:"Linear",[ta]:"Reinhard",[ea]:"Cineon",[_s]:"ACESFilmic",[ia]:"AgX",[sa]:"Neutral",[na]:"Custom"};function i1(s,t){let e=n1[t];return e===void 0?(Ft("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Il=new U;function s1(){Jt.getLuminanceCoefficients(Il);let s=Il.x.toFixed(4),t=Il.y.toFixed(4),e=Il.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function r1(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(pa).join(`
`)}function a1(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function o1(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function pa(s){return s!==""}function rd(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ad(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var l1=/^[ \t]*#include +<([\w\d./]+)>/gm;function Uh(s){return s.replace(l1,c1)}function c1(s,t){let e=Kt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Uh(e)}var h1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function od(s){return s.replace(h1,f1)}function f1(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function ld(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}var u1={[jr]:"SHADOWMAP_TYPE_PCF",[Qs]:"SHADOWMAP_TYPE_VSM"};function d1(s){return u1[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var p1={[er]:"ENVMAP_MODE_REFRACTION"};function m1(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":p1[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var g1={[ch]:"ENVMAP_BLENDING_MULTIPLY",[Tu]:"ENVMAP_BLENDING_MIX",[Au]:"ENVMAP_BLENDING_ADD"};function x1(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":g1[s.combine]||"ENVMAP_BLENDING_NONE"}function _1(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=d1(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",f=m1(e),h=x1(e),u=r1(e),d=a1(r),p=i.createProgram(),x,g,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(pa).join(`
`),x.length>0&&(x+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(pa).join(`
`),g.length>0&&(g+=`
`)):(x=[ld(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+f:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(pa).join(`
`),g=[ld(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+f:"",e.envMap?"#define "+h:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==li?"#define TONE_MAPPING":"",e.toneMapping!==li?Kt.tonemapping_pars_fragment:"",e.toneMapping!==li?i1("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Kt.colorspace_pars_fragment,e1("linearToOutputTexel",e.outputColorSpace),s1(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(pa).join(`
`)),a=Uh(a),a=rd(a,e),a=ad(a,e),o=Uh(o),o=rd(o,e),o=ad(o,e),a=od(a),o=od(o),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,x=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,g=["#define varying in",e.glslVersion===yh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===yh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let _=m+x+a,v=m+g+o,y=nd(i,i.VERTEX_SHADER,_),S=nd(i,i.FRAGMENT_SHADER,v);i.attachShader(p,y),i.attachShader(p,S),e.index0AttributeName!==void 0?i.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function w(R){if(s.debug.checkShaderErrors){let I=i.getProgramInfoLog(p)||"",N=i.getShaderInfoLog(y)||"",B=i.getShaderInfoLog(S)||"",C=I.trim(),G=N.trim(),q=B.trim(),k=!0,Y=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(k=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,y,S);else{let X=sd(i,y,"vertex"),tt=sd(i,S,"fragment");kt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+C+`
`+X+`
`+tt)}else C!==""?Ft("WebGLProgram: Program Info Log:",C):(G===""||q==="")&&(Y=!1);Y&&(R.diagnostics={runnable:k,programLog:C,vertexShader:{log:G,prefix:x},fragmentShader:{log:q,prefix:g}})}i.deleteShader(y),i.deleteShader(S),M=new sr(i,p),b=o1(i,p)}let M;this.getUniforms=function(){return M===void 0&&w(this),M};let b;this.getAttributes=function(){return b===void 0&&w(this),b};let L=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=i.getProgramParameter(p,$x)),L},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=jx++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=S,this}var v1=0,zh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Bh(t),e.set(t,n)),n}},Bh=class{constructor(t){this.id=v1++,this.code=t,this.usedTimes=0}};function y1(s){return s===es||s===ha||s===fa}function M1(s,t,e,n,i,r){let a=new Dr,o=new zh,l=new Set,c=[],f=new Map,h=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(M){return l.add(M),M===0?"uv":`uv${M}`}function p(M,b,L,R,I,N){let B=R.fog,C=I.geometry,G=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?R.environment:null,q=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap,k=t.get(M.envMap||G,q),Y=u[M.type],X=n.precision;M.precision!==null&&(X=n.getMaxPrecision(M.precision),X!==M.precision&&Ft("WebGLProgram.getParameters:",M.precision,"not supported, using",X,"instead."));let tt=C.morphAttributes.position||C.morphAttributes.normal||C.morphAttributes.color,nt=tt!==void 0?tt.length:0,yt=0;C.morphAttributes.position!==void 0&&(yt=1),C.morphAttributes.normal!==void 0&&(yt=2),C.morphAttributes.color!==void 0&&(yt=3);let Wt,j,xt,bt;if(Y){let mt=hi[Y];Wt=mt.vertexShader,j=mt.fragmentShader}else{Wt=M.vertexShader,j=M.fragmentShader;let mt=o.getVertexShaderStage(M),ue=o.getFragmentShaderStage(M);o.update(M,mt,ue),xt=mt.id,bt=ue.id}let Dt=s.getRenderTarget(),_t=s.state.buffers.depth.getReversed(),qt=I.isInstancedMesh===!0,Ue=I.isBatchedMesh===!0,Ot=!!M.map,fe=!!M.matcap,_e=!!k,Qt=_e&&k.isPMREMTexture===!0,rn=!!M.aoMap,Ve=!!M.lightMap,bn=!!M.bumpMap&&M.wireframe===!1,Ie=!!M.normalMap,ti=!!M.displacementMap,Ze=!!M.emissiveMap,Nn=!!M.metalnessMap,Fn=!!M.roughnessMap,On=M.anisotropy>0,z=M.clearcoat>0,Un=M.diffuseRoughness>0,Re=M.dispersion>0,Ce=M.retroreflectivity>0,pt=M.iridescence>0,We=M.sheen>0,Nt=M.transmission>0,Ht=On&&!!M.anisotropyMap,P=z&&!!M.clearcoatMap,E=z&&!!M.clearcoatNormalMap,V=z&&!!M.clearcoatRoughnessMap,it=Un&&!!M.diffuseRoughnessMap,et=pt&&!!M.iridescenceMap,at=pt&&!!M.iridescenceThicknessMap,ut=We&&!!M.sheenColorMap,J=We&&!!M.sheenRoughnessMap,$=!!M.specularMap,lt=!!M.specularColorMap,D=!!M.specularIntensityMap,Q=Nt&&!!M.transmissionMap,K=Nt&&!!M.thicknessMap,ct=!!M.gradientMap,rt=!!M.alphaMap,ot=M.alphaTest>0,Ct=!!M.alphaHash,Zt=!!M.extensions,st=li;M.toneMapped&&(Dt===null||Dt.isXRRenderTarget===!0)&&(st=s.toneMapping);let Pt=Qt?k.isCompressedCubeTexture?k.image[0].mipmaps:k.mipmaps:null,Yt={shaderID:Y,shaderType:M.type,shaderName:M.name,vertexShader:Wt,fragmentShader:j,defines:M.defines,customVertexShaderID:xt,customFragmentShaderID:bt,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:X,batching:Ue,batchingColor:Ue&&I._colorsTexture!==null,instancing:qt,instancingColor:qt&&I.instanceColor!==null,instancingMorph:qt&&I.morphTexture!==null,outputColorSpace:Dt===null?s.outputColorSpace:Dt.isXRRenderTarget===!0?Dt.texture.colorSpace:Jt.workingColorSpace,alphaToCoverage:!!M.alphaToCoverage,map:Ot,matcap:fe,envMap:_e,envMapMode:_e&&k.mapping,envMapPMREM:Qt,envMapMaxLod:Qt?Pt.length-1:null,envMapSize:Qt?Pt[0].width:null,aoMap:rn,lightMap:Ve,bumpMap:bn,normalMap:Ie,displacementMap:ti,emissiveMap:Ze,normalMapObjectSpace:Ie&&M.normalMapType===Iu,normalMapTangentSpace:Ie&&M.normalMapType===Rl,packedNormalMap:Ie&&M.normalMapType===Rl&&y1(M.normalMap.format),metalnessMap:Nn,roughnessMap:Fn,anisotropy:On,anisotropyMap:Ht,clearcoat:z,clearcoatMap:P,clearcoatNormalMap:E,clearcoatRoughnessMap:V,diffuseRoughness:Un,diffuseRoughnessMap:it,dispersion:Re,retroreflection:Ce,iridescence:pt,iridescenceMap:et,iridescenceThicknessMap:at,sheen:We,sheenColorMap:ut,sheenRoughnessMap:J,specularMap:$,specularColorMap:lt,specularIntensityMap:D,transmission:Nt,transmissionMap:Q,thicknessMap:K,gradientMap:ct,opaque:M.transparent===!1&&M.blending===tr&&M.alphaToCoverage===!1,alphaMap:rt,alphaTest:ot,alphaHash:Ct,combine:M.combine,mapUv:Ot&&d(M.map.channel),aoMapUv:rn&&d(M.aoMap.channel),lightMapUv:Ve&&d(M.lightMap.channel),bumpMapUv:bn&&d(M.bumpMap.channel),normalMapUv:Ie&&d(M.normalMap.channel),displacementMapUv:ti&&d(M.displacementMap.channel),emissiveMapUv:Ze&&d(M.emissiveMap.channel),metalnessMapUv:Nn&&d(M.metalnessMap.channel),roughnessMapUv:Fn&&d(M.roughnessMap.channel),anisotropyMapUv:Ht&&d(M.anisotropyMap.channel),clearcoatMapUv:P&&d(M.clearcoatMap.channel),clearcoatNormalMapUv:E&&d(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:V&&d(M.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:it&&d(M.diffuseRoughnessMap.channel),iridescenceMapUv:et&&d(M.iridescenceMap.channel),iridescenceThicknessMapUv:at&&d(M.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&d(M.sheenColorMap.channel),sheenRoughnessMapUv:J&&d(M.sheenRoughnessMap.channel),specularMapUv:$&&d(M.specularMap.channel),specularColorMapUv:lt&&d(M.specularColorMap.channel),specularIntensityMapUv:D&&d(M.specularIntensityMap.channel),transmissionMapUv:Q&&d(M.transmissionMap.channel),thicknessMapUv:K&&d(M.thicknessMap.channel),alphaMapUv:rt&&d(M.alphaMap.channel),vertexTangents:!!C.attributes.tangent&&(Ie||On),vertexNormals:!!C.attributes.normal,vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!C.attributes.color&&C.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!C.attributes.uv&&(Ot||rt),fog:!!B,useFog:M.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:M.wireframe===!1&&(M.flatShading===!0||C.attributes.normal===void 0&&Ie===!1&&(M.isMeshLambertMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isMeshPhysicalMaterial)),sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:_t,skinning:I.isSkinnedMesh===!0,hasPositionAttribute:C.attributes.position!==void 0,morphTargets:C.morphAttributes.position!==void 0,morphNormals:C.morphAttributes.normal!==void 0,morphColors:C.morphAttributes.color!==void 0,morphTargetsCount:nt,morphTextureStride:yt,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:N.filter(mt=>mt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:M.dithering,shadowMapEnabled:s.shadowMap.enabled&&L.length>0,shadowMapType:s.shadowMap.type,toneMapping:st,decodeVideoTexture:Ot&&M.map.isVideoTexture===!0&&Jt.getTransfer(M.map.colorSpace)===ce,decodeVideoTextureEmissive:Ze&&M.emissiveMap.isVideoTexture===!0&&Jt.getTransfer(M.emissiveMap.colorSpace)===ce,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===un,flipSided:M.side===on,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Zt&&M.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Zt&&M.extensions.multiDraw===!0||Ue)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Yt.vertexUv1s=l.has(1),Yt.vertexUv2s=l.has(2),Yt.vertexUv3s=l.has(3),l.clear(),Yt}function x(M){let b=[];if(M.shaderID?b.push(M.shaderID):(b.push(M.customVertexShaderID),b.push(M.customFragmentShaderID)),M.defines!==void 0)for(let L in M.defines)b.push(L),b.push(M.defines[L]);return M.isRawShaderMaterial===!1&&(g(b,M),m(b,M),b.push(s.outputColorSpace)),b.push(M.customProgramCacheKey),b.join()}function g(M,b){M.push(b.precision),M.push(b.outputColorSpace),M.push(b.envMapMode),M.push(b.envMapPMREM),M.push(b.envMapMaxLod),M.push(b.envMapSize),M.push(b.mapUv),M.push(b.alphaMapUv),M.push(b.lightMapUv),M.push(b.aoMapUv),M.push(b.bumpMapUv),M.push(b.normalMapUv),M.push(b.displacementMapUv),M.push(b.emissiveMapUv),M.push(b.metalnessMapUv),M.push(b.roughnessMapUv),M.push(b.anisotropyMapUv),M.push(b.clearcoatMapUv),M.push(b.clearcoatNormalMapUv),M.push(b.clearcoatRoughnessMapUv),M.push(b.diffuseRoughnessMapUv),M.push(b.iridescenceMapUv),M.push(b.iridescenceThicknessMapUv),M.push(b.sheenColorMapUv),M.push(b.sheenRoughnessMapUv),M.push(b.specularMapUv),M.push(b.specularColorMapUv),M.push(b.specularIntensityMapUv),M.push(b.transmissionMapUv),M.push(b.thicknessMapUv),M.push(b.combine),M.push(b.fogExp2),M.push(b.sizeAttenuation),M.push(b.morphTargetsCount),M.push(b.numSunLights),M.push(b.numDirLights),M.push(b.numPointLights),M.push(b.numSpotLights),M.push(b.numSpotLightMaps),M.push(b.numHemiLights),M.push(b.numRectAreaLights),M.push(b.numSunLightShadows),M.push(b.numDirLightShadows),M.push(b.numPointLightShadows),M.push(b.numSpotLightShadows),M.push(b.numSpotLightShadowsWithMaps),M.push(b.numLightProbes),M.push(b.numLightProbeGrids),M.push(b.shadowMapType),M.push(b.toneMapping),M.push(b.numClippingPlanes),M.push(b.numClipIntersection),M.push(b.depthPacking)}function m(M,b){a.disableAll(),b.instancing&&a.enable(0),b.instancingColor&&a.enable(1),b.instancingMorph&&a.enable(2),b.matcap&&a.enable(3),b.envMap&&a.enable(4),b.normalMapObjectSpace&&a.enable(5),b.normalMapTangentSpace&&a.enable(6),b.clearcoat&&a.enable(7),b.iridescence&&a.enable(8),b.alphaTest&&a.enable(9),b.vertexColors&&a.enable(10),b.vertexAlphas&&a.enable(11),b.vertexUv1s&&a.enable(12),b.vertexUv2s&&a.enable(13),b.vertexUv3s&&a.enable(14),b.vertexTangents&&a.enable(15),b.anisotropy&&a.enable(16),b.alphaHash&&a.enable(17),b.batching&&a.enable(18),b.dispersion&&a.enable(19),b.retroreflection&&a.enable(24),b.diffuseRoughness&&a.enable(25),b.batchingColor&&a.enable(20),b.gradientMap&&a.enable(21),b.packedNormalMap&&a.enable(22),b.vertexNormals&&a.enable(23),M.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),b.numLightProbeGrids>0&&a.enable(22),b.hasPositionAttribute&&a.enable(23),M.push(a.mask)}function _(M){let b=u[M.type],L;if(b){let R=hi[b];L=Ni.clone(R.uniforms)}else L=M.uniforms;return L}function v(M,b){let L=f.get(b);return L!==void 0?++L.usedTimes:(L=new _1(s,b,M,i),c.push(L),f.set(b,L)),L}function y(M){if(--M.usedTimes===0){let b=c.indexOf(M);c[b]=c[c.length-1],c.pop(),f.delete(M.cacheKey),M.destroy()}}function S(M){o.remove(M)}function w(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:_,acquireProgram:v,releaseProgram:y,releaseShaderCache:S,programs:c,dispose:w}}function S1(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function b1(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function cd(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function hd(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function o(u,d,p,x,g,m){let _=s[t];return _===void 0?(_={id:u.id,object:u,geometry:d,material:p,materialVariant:a(u),groupOrder:x,renderOrder:u.renderOrder,z:g,group:m},s[t]=_):(_.id=u.id,_.object=u,_.geometry=d,_.material=p,_.materialVariant=a(u),_.groupOrder=x,_.renderOrder=u.renderOrder,_.z=g,_.group=m),t++,_}function l(u,d,p,x,g,m,_){_.reversedDepth===!0&&(g=-g);let v=o(u,d,p,x,g,m);p.transmission>0?n.push(v):p.transparent===!0?i.push(v):e.push(v)}function c(u,d,p,x,g,m){let _=o(u,d,p,x,g,m);p.transmission>0?n.unshift(_):p.transparent===!0?i.unshift(_):e.unshift(_)}function f(u,d){e.length>1&&e.sort(u||b1),n.length>1&&n.sort(d||cd),i.length>1&&i.sort(d||cd)}function h(){for(let u=t,d=s.length;u<d;u++){let p=s[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:h,sort:f}}function w1(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new hd,s.set(n,[a])):i>=r.length?(a=new hd,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function E1(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new U,color:new ft};break;case"SpotLight":e={position:new U,direction:new U,color:new ft,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new U,color:new ft,distance:0,decay:0};break;case"HemisphereLight":e={direction:new U,skyColor:new ft,groundColor:new ft};break;case"RectAreaLight":e={color:new ft,position:new U,halfWidth:new U,halfHeight:new U};break}return s[t.id]=e,e}}}function T1(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Lt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var A1=0;function R1(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function C1(s){let t=new E1,e=T1(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new U);let i=new U,r=new le,a=new le;function o(c){let f=0,h=0,u=0;for(let N=0;N<9;N++)n.probe[N].set(0,0,0);let d=0,p=0,x=0,g=0,m=0,_=0,v=0,y=0,S=0,w=0,M=0,b=0,L=0,R=0;c.sort(R1);for(let N=0,B=c.length;N<B;N++){let C=c[N],G=C.color,q=C.intensity,k=C.distance,Y=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===es?Y=C.shadow.map.texture:Y=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)f+=G.r*q,h+=G.g*q,u+=G.b*q;else if(C.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(C.sh.coefficients[X],q);R++}else if(C.isSunLight){let X=t.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let tt=C.shadow,nt=e.get(C);nt.shadowIntensity=tt.intensity,nt.shadowBias=tt.bias,nt.shadowNormalBias=tt.normalBias,nt.shadowRadius=tt.radius,nt.shadowMapSize.copy(tt.mapSize).multiply(tt.getFrameExtents()),n.sunShadow[p]=nt,n.sunShadowMap[p]=Y;let yt=tt.getViewportCount();for(let Wt=0;Wt<yt;Wt++)n.sunShadowMatrix[x+Wt]=tt.getMatrix(Wt),n.sunShadowCascade[x+Wt]=tt._cascadeData[Wt];x+=yt,p++}n.sun[d]=X,d++}else if(C.isDirectionalLight){let X=t.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let tt=C.shadow,nt=e.get(C);nt.shadowIntensity=tt.intensity,nt.shadowBias=tt.bias,nt.shadowNormalBias=tt.normalBias,nt.shadowRadius=tt.radius,nt.shadowMapSize=tt.mapSize,n.directionalShadow[g]=nt,n.directionalShadowMap[g]=Y,n.directionalShadowMatrix[g]=C.shadow.matrix,S++}n.directional[g]=X,g++}else if(C.isSpotLight){let X=t.get(C);X.position.setFromMatrixPosition(C.matrixWorld),X.color.copy(G).multiplyScalar(q),X.distance=k,X.coneCos=Math.cos(C.angle),X.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),X.decay=C.decay,n.spot[_]=X;let tt=C.shadow;if(C.map&&(n.spotLightMap[b]=C.map,b++,tt.updateMatrices(C),C.castShadow&&L++),n.spotLightMatrix[_]=tt.matrix,C.castShadow){let nt=e.get(C);nt.shadowIntensity=tt.intensity,nt.shadowBias=tt.bias,nt.shadowNormalBias=tt.normalBias,nt.shadowRadius=tt.radius,nt.shadowMapSize=tt.mapSize,n.spotShadow[_]=nt,n.spotShadowMap[_]=Y,M++}_++}else if(C.isRectAreaLight){let X=t.get(C);X.color.copy(G).multiplyScalar(q),X.halfWidth.set(C.width*.5,0,0),X.halfHeight.set(0,C.height*.5,0),n.rectArea[v]=X,v++}else if(C.isPointLight){let X=t.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity),X.distance=C.distance,X.decay=C.decay,C.castShadow){let tt=C.shadow,nt=e.get(C);nt.shadowIntensity=tt.intensity,nt.shadowBias=tt.bias,nt.shadowNormalBias=tt.normalBias,nt.shadowRadius=tt.radius,nt.shadowMapSize=tt.mapSize,nt.shadowCameraNear=tt.camera.near,nt.shadowCameraFar=tt.camera.far,n.pointShadow[m]=nt,n.pointShadowMap[m]=Y,n.pointShadowMatrix[m]=C.shadow.matrix,w++}n.point[m]=X,m++}else if(C.isHemisphereLight){let X=t.get(C);X.skyColor.copy(C.color).multiplyScalar(q),X.groundColor.copy(C.groundColor).multiplyScalar(q),n.hemi[y]=X,y++}}v>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=gt.LTC_FLOAT_1,n.rectAreaLTC2=gt.LTC_FLOAT_2):(n.rectAreaLTC1=gt.LTC_HALF_1,n.rectAreaLTC2=gt.LTC_HALF_2)),n.ambient[0]=f,n.ambient[1]=h,n.ambient[2]=u;let I=n.hash;(I.sunLength!==d||I.directionalLength!==g||I.pointLength!==m||I.spotLength!==_||I.rectAreaLength!==v||I.hemiLength!==y||I.numSunShadows!==p||I.numDirectionalShadows!==S||I.numPointShadows!==w||I.numSpotShadows!==M||I.numSpotMaps!==b||I.numLightProbes!==R)&&(n.sun.length=d,n.directional.length=g,n.spot.length=_,n.rectArea.length=v,n.point.length=m,n.hemi.length=y,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.directionalShadowMatrix.length=S,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=M,n.spotShadowMap.length=M,n.spotLightMatrix.length=M+b-L,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=L,n.numLightProbes=R,I.sunLength=d,I.directionalLength=g,I.pointLength=m,I.spotLength=_,I.rectAreaLength=v,I.hemiLength=y,I.numSunShadows=p,I.numDirectionalShadows=S,I.numPointShadows=w,I.numSpotShadows=M,I.numSpotMaps=b,I.numLightProbes=R,n.version=A1++)}function l(c,f){let h=0,u=0,d=0,p=0,x=0,g=0,m=f.matrixWorldInverse;for(let _=0,v=c.length;_<v;_++){let y=c[_];if(y.isSunLight){let S=n.sun[h];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(m),h++}else if(y.isDirectionalLight){let S=n.directional[u];S.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(m),u++}else if(y.isSpotLight){let S=n.spot[p];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(m),S.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(m),p++}else if(y.isRectAreaLight){let S=n.rectArea[x];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(m),a.identity(),r.copy(y.matrixWorld),r.premultiply(m),a.extractRotation(r),S.halfWidth.set(y.width*.5,0,0),S.halfHeight.set(0,y.height*.5,0),S.halfWidth.applyMatrix4(a),S.halfHeight.applyMatrix4(a),x++}else if(y.isPointLight){let S=n.point[d];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(m),d++}else if(y.isHemisphereLight){let S=n.hemi[g];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:n}}function fd(s){let t=new C1(s),e=[],n=[],i=[];function r(h){f.camera=h,e.length=0,n.length=0,i.length=0}function a(h){h.isLightProbeGrid?i.push(h):e.push(h)}function o(h){n.push(h)}function l(){t.setup(e),i.sort((h,u)=>h.priority-u.priority||h.id-u.id)}function c(h){t.setupView(e,h)}let f={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:f,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function I1(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new fd(s),t.set(i,[o])):r>=a.length?(o=new fd(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var P1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,L1=`uniform sampler2D shadow_pass;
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
}`,D1=[new U(1,0,0),new U(-1,0,0),new U(0,1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1)],N1=[new U(0,-1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1),new U(0,-1,0),new U(0,-1,0)],ud=new le,da=new U,Dh=new U;function F1(s,t,e){let n=new Ji,i=new Lt,r=new Lt,a=new de,o=new Ro,l=new Co,c={},f=e.maxTextureSize,h={[Zn]:on,[on]:Zn,[un]:un},u=new me({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Lt},radius:{value:4}},vertexShader:P1,fragmentShader:L1}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let p=new we;p.setAttribute("position",new Ne(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new pe(p,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=jr;let m=this.type;this.render=function(w,M,b){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||w.length===0)return;this.type===Ho&&(Ft("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=jr);let L=s.getRenderTarget(),R=s.getActiveCubeFace(),I=s.getActiveMipmapLevel(),N=s.state;N.setBlending(Ii),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let B=m!==this.type;B&&M.traverse(function(C){C.material&&(Array.isArray(C.material)?C.material.forEach(G=>G.needsUpdate=!0):C.material.needsUpdate=!0)});for(let C=0,G=w.length;C<G;C++){let q=w[C],k=q.shadow;if(k===void 0){Ft("WebGLShadowMap:",q,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;i.copy(k.mapSize);let Y=k.getFrameExtents();i.multiply(Y),r.copy(k.mapSize),(i.x>f||i.y>f)&&(i.x>f&&(r.x=Math.floor(f/Y.x),i.x=r.x*Y.x,k.mapSize.x=r.x),i.y>f&&(r.y=Math.floor(f/Y.y),i.y=r.y*Y.y,k.mapSize.y=r.y));let X=s.state.buffers.depth.getReversed();if(k.camera._reversedDepth=X,k.map===null||B===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===Qs){if(q.isPointLight){Ft("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new Fe(i.x,i.y,{format:es,type:Ge,minFilter:Oe,magFilter:Oe,generateMipmaps:!1}),k.map.texture.name=q.name+".shadowMap",k.map.depthTexture=new Ri(i.x,i.y,Gn),k.map.depthTexture.name=q.name+".shadowMapDepth",k.map.depthTexture.format=wi,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=tn,k.map.depthTexture.magFilter=tn}else q.isPointLight?(k.map=new ma(i.x),k.map.depthTexture=new Gr(i.x,Kn)):(k.map=new Fe(i.x,i.y),k.map.depthTexture=new Ri(i.x,i.y,Kn)),k.map.depthTexture.name=q.name+".shadowMap",k.map.depthTexture.format=wi,this.type===jr?(k.map.depthTexture.compareFunction=X?_h:xh,k.map.depthTexture.minFilter=Oe,k.map.depthTexture.magFilter=Oe):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=tn,k.map.depthTexture.magFilter=tn);k.camera.updateProjectionMatrix()}k.map.isWebGLCubeRenderTarget!==!0&&(k.map.width!==i.x||k.map.height!==i.y)&&k.map.setSize(i.x,i.y);let tt=k.map.isWebGLCubeRenderTarget?6:k.getViewportCount();q.isPointLight!==!0&&k.updateMatrices(q,b);let nt=(k.camera.layers.mask&4294967294)!==0?k.camera.layers:b.layers;for(let yt=0;yt<tt;yt++){let Wt=k.getCamera(yt);if(q.isPointLight){let j=k.camera,xt=k.matrix,bt=q.distance||j.far;bt!==j.far&&(j.far=bt,j.updateProjectionMatrix()),da.setFromMatrixPosition(q.matrixWorld),j.position.copy(da),Dh.copy(j.position),Dh.add(D1[yt]),j.up.copy(N1[yt]),j.lookAt(Dh),j.updateMatrixWorld(),xt.makeTranslation(-da.x,-da.y,-da.z),ud.multiplyMatrices(j.projectionMatrix,j.matrixWorldInverse),k._frustum.setFromProjectionMatrix(ud,j.coordinateSystem,j.reversedDepth)}if(k.map.isWebGLCubeRenderTarget)s.setRenderTarget(k.map,yt),s.clear();else{yt===0&&(s.setRenderTarget(k.map),s.clear());let j=k.getViewport(yt);a.set(r.x*j.x,r.y*j.y,r.x*j.z,r.y*j.w),N.viewport(a)}n=k.getFrustum(yt),y(M,b,Wt,q,nt,this.type)}k.isPointLightShadow!==!0&&this.type===Qs&&_(k,b),k.needsUpdate=!1}m=this.type,g.needsUpdate=!1,s.setRenderTarget(L,R,I)};function _(w,M){let b=t.update(x);u.defines.VSM_SAMPLES!==w.blurSamples&&(u.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null?w.mapPass=new Fe(i.x,i.y,{format:es,type:Ge}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),u.uniforms.shadow_pass.value=w.map.depthTexture,u.uniforms.resolution.value.set(w.map.width,w.map.height),u.uniforms.radius.value=w.radius,s.setRenderTarget(w.mapPass),s.clear(),s.renderBufferDirect(M,null,b,u,x,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,s.setRenderTarget(w.map),s.clear(),s.renderBufferDirect(M,null,b,d,x,null)}function v(w,M,b,L){let R=null,I=b.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(I!==void 0)R=I;else if(R=b.isPointLight===!0?l:o,s.localClippingEnabled&&M.clipShadows===!0&&Array.isArray(M.clippingPlanes)&&M.clippingPlanes.length!==0||M.displacementMap&&M.displacementScale!==0||M.alphaMap&&M.alphaTest>0||M.map&&M.alphaTest>0||M.alphaToCoverage===!0){let N=R.uuid,B=M.uuid,C=c[N];C===void 0&&(C={},c[N]=C);let G=C[B];G===void 0&&(G=R.clone(),C[B]=G,M.addEventListener("dispose",S)),R=G}if(R.visible=M.visible,R.wireframe=M.wireframe,L===Qs?R.side=M.shadowSide!==null?M.shadowSide:M.side:R.side=M.shadowSide!==null?M.shadowSide:h[M.side],R.alphaMap=M.alphaMap,R.alphaTest=M.alphaToCoverage===!0?.5:M.alphaTest,R.map=M.map,R.clipShadows=M.clipShadows,R.clippingPlanes=M.clippingPlanes,R.clipIntersection=M.clipIntersection,R.displacementMap=M.displacementMap,R.displacementScale=M.displacementScale,R.displacementBias=M.displacementBias,R.wireframeLinewidth=M.wireframeLinewidth,R.linewidth=M.linewidth,b.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let N=s.properties.get(R);N.light=b}return R}function y(w,M,b,L,R,I){if(w.visible===!1)return;if(w.layers.test(R)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&I===Qs)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,w.matrixWorld);let C=t.update(w),G=w.material;if(Array.isArray(G)){let q=C.groups;for(let k=0,Y=q.length;k<Y;k++){let X=q[k],tt=G[X.materialIndex];if(tt&&tt.visible){let nt=v(w,tt,L,I);w.onBeforeShadow(s,w,M,b,C,nt,X),s.renderBufferDirect(b,null,C,nt,w,X),w.onAfterShadow(s,w,M,b,C,nt,X)}}}else if(G.visible){let q=v(w,G,L,I);w.onBeforeShadow(s,w,M,b,C,q,null),s.renderBufferDirect(b,null,C,q,w,null),w.onAfterShadow(s,w,M,b,C,q,null)}}let B=w.children;for(let C=0,G=B.length;C<G;C++)y(B[C],M,b,L,R,I)}function S(w){w.target.removeEventListener("dispose",S);for(let b in c){let L=c[b],R=w.target.uuid;R in L&&(L[R].dispose(),delete L[R])}}}function O1(s,t){function e(){let D=!1,Q=new de,K=null,ct=new de(0,0,0,0);return{setMask:function(rt){K!==rt&&!D&&(s.colorMask(rt,rt,rt,rt),K=rt)},setLocked:function(rt){D=rt},setClear:function(rt,ot,Ct,Zt,st){st===!0&&(rt*=Zt,ot*=Zt,Ct*=Zt),Q.set(rt,ot,Ct,Zt),ct.equals(Q)===!1&&(s.clearColor(rt,ot,Ct,Zt),ct.copy(Q))},reset:function(){D=!1,K=null,ct.set(-1,0,0,0)}}}function n(){let D=!1,Q=!1,K=null,ct=null,rt=null;return{setReversed:function(ot){if(Q!==ot){let Ct=t.get("EXT_clip_control");ot?Ct.clipControlEXT(Ct.LOWER_LEFT_EXT,Ct.ZERO_TO_ONE_EXT):Ct.clipControlEXT(Ct.LOWER_LEFT_EXT,Ct.NEGATIVE_ONE_TO_ONE_EXT),Q=ot;let Zt=rt;rt=null,this.setClear(Zt)}},getReversed:function(){return Q},setTest:function(ot){ot?_t(s.DEPTH_TEST):qt(s.DEPTH_TEST)},setMask:function(ot){K!==ot&&!D&&(s.depthMask(ot),K=ot)},setFunc:function(ot){if(Q&&(ot=Gu[ot]),ct!==ot){switch(ot){case lo:s.depthFunc(s.NEVER);break;case co:s.depthFunc(s.ALWAYS);break;case ho:s.depthFunc(s.LESS);break;case Hs:s.depthFunc(s.LEQUAL);break;case fo:s.depthFunc(s.EQUAL);break;case uo:s.depthFunc(s.GEQUAL);break;case po:s.depthFunc(s.GREATER);break;case mo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ct=ot}},setLocked:function(ot){D=ot},setClear:function(ot){rt!==ot&&(rt=ot,Q&&(ot=1-ot),s.clearDepth(ot))},reset:function(){D=!1,K=null,ct=null,rt=null,Q=!1}}}function i(){let D=!1,Q=null,K=null,ct=null,rt=null,ot=null,Ct=null,Zt=null,st=null;return{setTest:function(Pt){D||(Pt?_t(s.STENCIL_TEST):qt(s.STENCIL_TEST))},setMask:function(Pt){Q!==Pt&&!D&&(s.stencilMask(Pt),Q=Pt)},setFunc:function(Pt,Yt,mt){(K!==Pt||ct!==Yt||rt!==mt)&&(s.stencilFunc(Pt,Yt,mt),K=Pt,ct=Yt,rt=mt)},setOp:function(Pt,Yt,mt){(ot!==Pt||Ct!==Yt||Zt!==mt)&&(s.stencilOp(Pt,Yt,mt),ot=Pt,Ct=Yt,Zt=mt)},setLocked:function(Pt){D=Pt},setClear:function(Pt){st!==Pt&&(s.clearStencil(Pt),st=Pt)},reset:function(){D=!1,Q=null,K=null,ct=null,rt=null,ot=null,Ct=null,Zt=null,st=null}}}let r=new e,a=new n,o=new i,l={},c=new WeakMap,f={},h={},u={},d=new WeakMap,p=[],x=null,g=!1,m=null,_=null,v=null,y=null,S=null,w=null,M=null,b=new ft(0,0,0),L=0,R=!1,I=null,N=null,B=null,C=null,G=null,q=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,Y=0,X=s.getParameter(s.VERSION);X.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(X)[1]),k=Y>=1):X.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),k=Y>=2);let tt=null,nt={},yt=s.getParameter(s.SCISSOR_BOX),Wt=s.getParameter(s.VIEWPORT),j=new de().fromArray(yt),xt=new de().fromArray(Wt);function bt(D,Q,K,ct){let rt=new Uint8Array(4),ot=s.createTexture();s.bindTexture(D,ot),s.texParameteri(D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(D,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ct=0;Ct<K;Ct++)D===s.TEXTURE_3D||D===s.TEXTURE_2D_ARRAY?s.texImage3D(Q,0,s.RGBA,1,1,ct,0,s.RGBA,s.UNSIGNED_BYTE,rt):s.texImage2D(Q+Ct,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,rt);return ot}let Dt={};Dt[s.TEXTURE_2D]=bt(s.TEXTURE_2D,s.TEXTURE_2D,1),Dt[s.TEXTURE_CUBE_MAP]=bt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Dt[s.TEXTURE_2D_ARRAY]=bt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Dt[s.TEXTURE_3D]=bt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),_t(s.DEPTH_TEST),a.setFunc(Hs),bn(!1),Ie(sh),_t(s.CULL_FACE),rn(Ii);function _t(D){f[D]!==!0&&(s.enable(D),f[D]=!0)}function qt(D){f[D]!==!1&&(s.disable(D),f[D]=!1)}function Ue(D,Q){return u[D]!==Q?(s.bindFramebuffer(D,Q),u[D]=Q,D===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=Q),D===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=Q),!0):!1}function Ot(D,Q){let K=p,ct=!1;if(D){K=d.get(Q),K===void 0&&(K=[],d.set(Q,K));let rt=D.textures;if(K.length!==rt.length||K[0]!==s.COLOR_ATTACHMENT0){for(let ot=0,Ct=rt.length;ot<Ct;ot++)K[ot]=s.COLOR_ATTACHMENT0+ot;K.length=rt.length,ct=!0}}else K[0]!==s.BACK&&(K[0]=s.BACK,ct=!0);ct&&s.drawBuffers(K)}function fe(D){return x!==D?(s.useProgram(D),x=D,!0):!1}let _e={[xs]:s.FUNC_ADD,[cu]:s.FUNC_SUBTRACT,[hu]:s.FUNC_REVERSE_SUBTRACT};_e[fu]=s.MIN,_e[uu]=s.MAX;let Qt={[du]:s.ZERO,[pu]:s.ONE,[mu]:s.SRC_COLOR,[oh]:s.SRC_ALPHA,[Mu]:s.SRC_ALPHA_SATURATE,[vu]:s.DST_COLOR,[xu]:s.DST_ALPHA,[gu]:s.ONE_MINUS_SRC_COLOR,[lh]:s.ONE_MINUS_SRC_ALPHA,[yu]:s.ONE_MINUS_DST_COLOR,[_u]:s.ONE_MINUS_DST_ALPHA,[Su]:s.CONSTANT_COLOR,[bu]:s.ONE_MINUS_CONSTANT_COLOR,[wu]:s.CONSTANT_ALPHA,[Eu]:s.ONE_MINUS_CONSTANT_ALPHA};function rn(D,Q,K,ct,rt,ot,Ct,Zt,st,Pt){if(D===Ii){g===!0&&(qt(s.BLEND),g=!1);return}if(g===!1&&(_t(s.BLEND),g=!0),D!==lu){if(D!==m||Pt!==R){if((_!==xs||S!==xs)&&(s.blendEquation(s.FUNC_ADD),_=xs,S=xs),Pt)switch(D){case tr:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Pi:s.blendFunc(s.ONE,s.ONE);break;case rh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case ah:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:kt("WebGLState: Invalid blending: ",D);break}else switch(D){case tr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Pi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case rh:kt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ah:kt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:kt("WebGLState: Invalid blending: ",D);break}v=null,y=null,w=null,M=null,b.set(0,0,0),L=0,m=D,R=Pt}return}rt=rt||Q,ot=ot||K,Ct=Ct||ct,(Q!==_||rt!==S)&&(s.blendEquationSeparate(_e[Q],_e[rt]),_=Q,S=rt),(K!==v||ct!==y||ot!==w||Ct!==M)&&(s.blendFuncSeparate(Qt[K],Qt[ct],Qt[ot],Qt[Ct]),v=K,y=ct,w=ot,M=Ct),(Zt.equals(b)===!1||st!==L)&&(s.blendColor(Zt.r,Zt.g,Zt.b,st),b.copy(Zt),L=st),m=D,R=!1}function Ve(D,Q){D.side===un?qt(s.CULL_FACE):_t(s.CULL_FACE);let K=D.side===on;Q&&(K=!K),bn(K),D.blending===tr&&D.transparent===!1?rn(Ii):rn(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let ct=D.stencilWrite;o.setTest(ct),ct&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),Ze(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?_t(s.SAMPLE_ALPHA_TO_COVERAGE):qt(s.SAMPLE_ALPHA_TO_COVERAGE)}function bn(D){I!==D&&(D?s.frontFace(s.CW):s.frontFace(s.CCW),I=D)}function Ie(D){D!==au?(_t(s.CULL_FACE),D!==N&&(D===sh?s.cullFace(s.BACK):D===ou?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):qt(s.CULL_FACE),N=D}function ti(D){D!==B&&(k&&s.lineWidth(D),B=D)}function Ze(D,Q,K){D?(_t(s.POLYGON_OFFSET_FILL),(C!==Q||G!==K)&&(C=Q,G=K,a.getReversed()&&(Q=-Q,K=-K),s.polygonOffset(Q,K))):qt(s.POLYGON_OFFSET_FILL)}function Nn(D){D?_t(s.SCISSOR_TEST):qt(s.SCISSOR_TEST)}function Fn(D){D===void 0&&(D=s.TEXTURE0+q-1),tt!==D&&(s.activeTexture(D),tt=D)}function On(D,Q,K){K===void 0&&(tt===null?K=s.TEXTURE0+q-1:K=tt);let ct=nt[K];ct===void 0&&(ct={type:void 0,texture:void 0},nt[K]=ct),(ct.type!==D||ct.texture!==Q)&&(tt!==K&&(s.activeTexture(K),tt=K),s.bindTexture(D,Q||Dt[D]),ct.type=D,ct.texture=Q)}function z(){let D=nt[tt];D!==void 0&&D.type!==void 0&&(s.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Un(){try{s.compressedTexImage2D(...arguments)}catch(D){kt("WebGLState:",D)}}function Re(){try{s.compressedTexImage3D(...arguments)}catch(D){kt("WebGLState:",D)}}function Ce(){try{s.texSubImage2D(...arguments)}catch(D){kt("WebGLState:",D)}}function pt(){try{s.texSubImage3D(...arguments)}catch(D){kt("WebGLState:",D)}}function We(){try{s.compressedTexSubImage2D(...arguments)}catch(D){kt("WebGLState:",D)}}function Nt(){try{s.compressedTexSubImage3D(...arguments)}catch(D){kt("WebGLState:",D)}}function Ht(){try{s.texStorage2D(...arguments)}catch(D){kt("WebGLState:",D)}}function P(){try{s.texStorage3D(...arguments)}catch(D){kt("WebGLState:",D)}}function E(){try{s.texImage2D(...arguments)}catch(D){kt("WebGLState:",D)}}function V(){try{s.texImage3D(...arguments)}catch(D){kt("WebGLState:",D)}}function it(D){return h[D]!==void 0?h[D]:s.getParameter(D)}function et(D,Q){h[D]!==Q&&(s.pixelStorei(D,Q),h[D]=Q)}function at(D){j.equals(D)===!1&&(s.scissor(D.x,D.y,D.z,D.w),j.copy(D))}function ut(D){xt.equals(D)===!1&&(s.viewport(D.x,D.y,D.z,D.w),xt.copy(D))}function J(D,Q){let K=c.get(Q);K===void 0&&(K=new WeakMap,c.set(Q,K));let ct=K.get(D);ct===void 0&&(ct=s.getUniformBlockIndex(Q,D.name),s.uniformBlockBinding(Q,ct,ct),K.set(D,ct))}function $(D,Q,K){let rt=c.get(Q).get(D);l[rt]!==K&&(s.bindBufferBase(s.UNIFORM_BUFFER,rt,K),l[rt]=K)}function lt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),f={},h={},tt=null,nt={},u={},l={},d=new WeakMap,p=[],x=null,g=!1,m=null,_=null,v=null,y=null,S=null,w=null,M=null,b=new ft(0,0,0),L=0,R=!1,I=null,N=null,B=null,C=null,G=null,j.set(0,0,s.canvas.width,s.canvas.height),xt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:_t,disable:qt,bindFramebuffer:Ue,drawBuffers:Ot,useProgram:fe,setBlending:rn,setMaterial:Ve,setFlipSided:bn,setCullFace:Ie,setLineWidth:ti,setPolygonOffset:Ze,setScissorTest:Nn,activeTexture:Fn,bindTexture:On,unbindTexture:z,compressedTexImage2D:Un,compressedTexImage3D:Re,texImage2D:E,texImage3D:V,pixelStorei:et,getParameter:it,updateUBOMapping:J,uniformBlockBinding:$,texStorage2D:Ht,texStorage3D:P,texSubImage2D:Ce,texSubImage3D:pt,compressedTexSubImage2D:We,compressedTexSubImage3D:Nt,scissor:at,viewport:ut,reset:lt}}function U1(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Lt,f=new WeakMap,h=new Set,u,d=new WeakMap,p=new Set,x=new FinalizationRegistry(P=>p.delete(P)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(P,E){return g?new OffscreenCanvas(P,E):Lr("canvas")}function _(P,E,V){let it=1,et=Ht(P);if((et.width>V||et.height>V)&&(it=V/Math.max(et.width,et.height)),it<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let at=Math.floor(it*et.width),ut=Math.floor(it*et.height);u===void 0&&(u=m(at,ut));let J=E?m(at,ut):u;return J.width=at,J.height=ut,J.getContext("2d").drawImage(P,0,0,at,ut),Ft("WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+at+"x"+ut+")."),J}else return"data"in P&&Ft("WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),P;return P}function v(P){return P.generateMipmaps}function y(P){s.generateMipmap(P)}function S(P){return P.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?s.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function w(P,E,V,it,et,at=!1){if(P!==null){if(s[P]!==void 0)return s[P];Ft("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let ut;it&&(ut=t.get("EXT_texture_norm16"),ut||Ft("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=E;if(E===s.RED&&(V===s.FLOAT&&(J=s.R32F),V===s.HALF_FLOAT&&(J=s.R16F),V===s.UNSIGNED_BYTE&&(J=s.R8),V===s.UNSIGNED_SHORT&&ut&&(J=ut.R16_EXT),V===s.SHORT&&ut&&(J=ut.R16_SNORM_EXT)),E===s.RED_INTEGER&&(V===s.UNSIGNED_BYTE&&(J=s.R8UI),V===s.UNSIGNED_SHORT&&(J=s.R16UI),V===s.UNSIGNED_INT&&(J=s.R32UI),V===s.BYTE&&(J=s.R8I),V===s.SHORT&&(J=s.R16I),V===s.INT&&(J=s.R32I)),E===s.RG&&(V===s.FLOAT&&(J=s.RG32F),V===s.HALF_FLOAT&&(J=s.RG16F),V===s.UNSIGNED_BYTE&&(J=s.RG8),V===s.UNSIGNED_SHORT&&ut&&(J=ut.RG16_EXT),V===s.SHORT&&ut&&(J=ut.RG16_SNORM_EXT)),E===s.RG_INTEGER&&(V===s.UNSIGNED_BYTE&&(J=s.RG8UI),V===s.UNSIGNED_SHORT&&(J=s.RG16UI),V===s.UNSIGNED_INT&&(J=s.RG32UI),V===s.BYTE&&(J=s.RG8I),V===s.SHORT&&(J=s.RG16I),V===s.INT&&(J=s.RG32I)),E===s.RGB_INTEGER&&(V===s.UNSIGNED_BYTE&&(J=s.RGB8UI),V===s.UNSIGNED_SHORT&&(J=s.RGB16UI),V===s.UNSIGNED_INT&&(J=s.RGB32UI),V===s.BYTE&&(J=s.RGB8I),V===s.SHORT&&(J=s.RGB16I),V===s.INT&&(J=s.RGB32I)),E===s.RGBA_INTEGER&&(V===s.UNSIGNED_BYTE&&(J=s.RGBA8UI),V===s.UNSIGNED_SHORT&&(J=s.RGBA16UI),V===s.UNSIGNED_INT&&(J=s.RGBA32UI),V===s.BYTE&&(J=s.RGBA8I),V===s.SHORT&&(J=s.RGBA16I),V===s.INT&&(J=s.RGBA32I)),E===s.RGB&&(V===s.UNSIGNED_SHORT&&ut&&(J=ut.RGB16_EXT),V===s.SHORT&&ut&&(J=ut.RGB16_SNORM_EXT),V===s.UNSIGNED_INT_5_9_9_9_REV&&(J=s.RGB9_E5),V===s.UNSIGNED_INT_10F_11F_11F_REV&&(J=s.R11F_G11F_B10F)),E===s.RGBA){let $=at?Pr:Jt.getTransfer(et);V===s.FLOAT&&(J=s.RGBA32F),V===s.HALF_FLOAT&&(J=s.RGBA16F),V===s.UNSIGNED_BYTE&&(J=$===ce?s.SRGB8_ALPHA8:s.RGBA8),V===s.UNSIGNED_SHORT&&ut&&(J=ut.RGBA16_EXT),V===s.SHORT&&ut&&(J=ut.RGBA16_SNORM_EXT),V===s.UNSIGNED_SHORT_4_4_4_4&&(J=s.RGBA4),V===s.UNSIGNED_SHORT_5_5_5_1&&(J=s.RGB5_A1)}return(J===s.R16F||J===s.R32F||J===s.RG16F||J===s.RG32F||J===s.RGBA16F||J===s.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function M(P,E){let V;return P?E===null||E===Kn||E===ys?V=s.DEPTH24_STENCIL8:E===Gn?V=s.DEPTH32F_STENCIL8:E===nr&&(V=s.DEPTH24_STENCIL8,Ft("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===Kn||E===ys?V=s.DEPTH_COMPONENT24:E===Gn?V=s.DEPTH_COMPONENT32F:E===nr&&(V=s.DEPTH_COMPONENT16),V}function b(P,E){return v(P)===!0||P.isFramebufferTexture&&P.minFilter!==tn&&P.minFilter!==Oe?Math.log2(Math.max(E.width,E.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?E.mipmaps.length:1}function L(P){let E=new WeakRef(P);n.get(P).__ref=E,p.add(E),x.register(P,E,E)}function R(P){let E=n.get(P).__ref;E!==void 0&&(p.delete(E),x.unregister(E))}function I(P){B(P.target)}function N(P){C(P.target)}function B(P){P.removeEventListener("dispose",I),R(P),q(P),P.isVideoTexture&&f.delete(P),P.isHTMLTexture&&h.delete(P)}function C(P){P.removeEventListener("dispose",N),R(P),Y(P)}function G(){for(let P of p){let E=P.deref();E!==void 0&&(E.isRenderTarget===!0?C(E):B(E))}p.clear(),h.clear()}function q(P){let E=n.get(P);if(E.__webglInit===void 0)return;let V=P.source,it=d.get(V);if(it){let et=it[E.__cacheKey];et.usedTimes--,et.usedTimes===0&&k(P),Object.keys(it).length===0&&d.delete(V)}n.remove(P)}function k(P){let E=n.get(P);s.deleteTexture(E.__webglTexture);let V=P.source,it=d.get(V);delete it[E.__cacheKey],a.memory.textures--}function Y(P){let E=n.get(P);E.__depthDisposeCallback&&E.__depthDisposeCallback();let V=P.depthTexture;if(V&&V.renderTarget===P&&B(V),P.isWebGLCubeRenderTarget)for(let et=0;et<6;et++){if(Array.isArray(E.__webglFramebuffer[et]))for(let at=0;at<E.__webglFramebuffer[et].length;at++)s.deleteFramebuffer(E.__webglFramebuffer[et][at]);else s.deleteFramebuffer(E.__webglFramebuffer[et]);E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer[et])}else{if(Array.isArray(E.__webglFramebuffer))for(let et=0;et<E.__webglFramebuffer.length;et++)s.deleteFramebuffer(E.__webglFramebuffer[et]);else s.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&s.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let et=0;et<E.__webglColorRenderbuffer.length;et++)E.__webglColorRenderbuffer[et]&&s.deleteRenderbuffer(E.__webglColorRenderbuffer[et]);E.__webglDepthRenderbuffer&&s.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let it=P.textures;for(let et=0,at=it.length;et<at;et++){let ut=n.get(it[et]);ut.__webglTexture&&(s.deleteTexture(ut.__webglTexture),a.memory.textures--),n.remove(it[et])}n.remove(P)}let X=0;function tt(){X=0}function nt(){return X}function yt(P){X=P}function Wt(){let P=X;return P>=i.maxTextures&&Ft("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+i.maxTextures),X+=1,P}function j(P){let E=[];return E.push(P.wrapS),E.push(P.wrapT),E.push(P.wrapR||0),E.push(P.magFilter),E.push(P.minFilter),E.push(P.anisotropy),E.push(P.internalFormat),E.push(P.format),E.push(P.type),E.push(P.generateMipmaps),E.push(P.mipmapsAutoUpdate),E.push(P.premultiplyAlpha),E.push(P.flipY),E.push(P.unpackAlignment),E.push(P.colorSpace),E.join()}function xt(P,E){let V=n.get(P);if(P.isVideoTexture&&We(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&V.__version!==P.version){let it=P.image;if(it===null)Ft("WebGLRenderer: Texture marked for update but no image data found.");else if(it.complete===!1)Ft("WebGLRenderer: Texture marked for update but image is incomplete");else{Ve(V,P,E);return}}else P.isExternalTexture&&(V.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,V.__webglTexture,s.TEXTURE0+E)}function bt(P,E){let V=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&V.__version!==P.version){Ve(V,P,E);return}else P.isExternalTexture&&(V.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,V.__webglTexture,s.TEXTURE0+E)}function Dt(P,E){let V=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&V.__version!==P.version){Ve(V,P,E);return}e.bindTexture(s.TEXTURE_3D,V.__webglTexture,s.TEXTURE0+E)}function _t(P,E){let V=n.get(P);if(P.version>0&&V.__version!==P.version){bn(V,P,E);return}e.bindTexture(s.TEXTURE_CUBE_MAP,V.__webglTexture,s.TEXTURE0+E)}let qt={[ps]:s.REPEAT,[ni]:s.CLAMP_TO_EDGE,[go]:s.MIRRORED_REPEAT},Ue={[tn]:s.NEAREST,[Ru]:s.NEAREST_MIPMAP_NEAREST,[ra]:s.NEAREST_MIPMAP_LINEAR,[Oe]:s.LINEAR,[Xo]:s.LINEAR_MIPMAP_NEAREST,[wn]:s.LINEAR_MIPMAP_LINEAR},Ot={[Lu]:s.NEVER,[vh]:s.ALWAYS,[Du]:s.LESS,[xh]:s.LEQUAL,[Nu]:s.EQUAL,[_h]:s.GEQUAL,[Fu]:s.GREATER,[Ou]:s.NOTEQUAL};function fe(P,E){if(E.type===Gn&&t.has("OES_texture_float_linear")===!1&&(E.magFilter===Oe||E.magFilter===Xo||E.magFilter===ra||E.magFilter===wn||E.minFilter===Oe||E.minFilter===Xo||E.minFilter===ra||E.minFilter===wn)&&Ft("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(P,s.TEXTURE_WRAP_S,qt[E.wrapS]),s.texParameteri(P,s.TEXTURE_WRAP_T,qt[E.wrapT]),(P===s.TEXTURE_3D||P===s.TEXTURE_2D_ARRAY)&&s.texParameteri(P,s.TEXTURE_WRAP_R,qt[E.wrapR]),s.texParameteri(P,s.TEXTURE_MAG_FILTER,Ue[E.magFilter]),s.texParameteri(P,s.TEXTURE_MIN_FILTER,Ue[E.minFilter]),E.compareFunction&&(s.texParameteri(P,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(P,s.TEXTURE_COMPARE_FUNC,Ot[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===tn||E.minFilter!==ra&&E.minFilter!==wn||E.type===Gn&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let V=t.get("EXT_texture_filter_anisotropic");s.texParameterf(P,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,i.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function _e(P,E){let V=!1;P.__webglInit===void 0&&(P.__webglInit=!0,E.addEventListener("dispose",I),L(E));let it=E.source,et=d.get(it);et===void 0&&(et={},d.set(it,et));let at=j(E);if(at!==P.__cacheKey){et[at]===void 0&&(et[at]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,V=!0),et[at].usedTimes++;let ut=et[P.__cacheKey];ut!==void 0&&(et[P.__cacheKey].usedTimes--,ut.usedTimes===0&&k(E)),P.__cacheKey=at,P.__webglTexture=et[at].texture}return V}function Qt(P,E,V){return Math.floor(Math.floor(P/V)/E)}function rn(P,E,V,it){let at=P.updateRanges;if(at.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,E.width,E.height,V,it,E.data);else{at.sort((D,Q)=>D.start-Q.start);let ut=0;for(let D=1;D<at.length;D++){let Q=at[ut],K=at[D],ct=Q.start+Q.count,rt=Qt(K.start,E.width,4),ot=Qt(Q.start,E.width,4);K.start<=ct+1&&rt===ot&&Qt(K.start+K.count-1,E.width,4)===rt?Q.count=Math.max(Q.count,K.start+K.count-Q.start):(++ut,at[ut]=K)}at.length=ut+1;let J=e.getParameter(s.UNPACK_ROW_LENGTH),$=e.getParameter(s.UNPACK_SKIP_PIXELS),lt=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,E.width);for(let D=0,Q=at.length;D<Q;D++){let K=at[D],ct=Math.floor(K.start/4),rt=Math.ceil(K.count/4),ot=ct%E.width,Ct=Math.floor(ct/E.width),Zt=rt,st=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,ot),e.pixelStorei(s.UNPACK_SKIP_ROWS,Ct),e.texSubImage2D(s.TEXTURE_2D,0,ot,Ct,Zt,st,V,it,E.data)}P.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,J),e.pixelStorei(s.UNPACK_SKIP_PIXELS,$),e.pixelStorei(s.UNPACK_SKIP_ROWS,lt)}}function Ve(P,E,V){let it=s.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(it=s.TEXTURE_2D_ARRAY),E.isData3DTexture&&(it=s.TEXTURE_3D);let et=_e(P,E),at=E.source;e.bindTexture(it,P.__webglTexture,s.TEXTURE0+V);let ut=n.get(at);if(at.version!==ut.__version||et===!0){if(e.activeTexture(s.TEXTURE0+V),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){let st=Jt.getPrimaries(Jt.workingColorSpace),Pt=E.colorSpace===Di?null:Jt.getPrimaries(E.colorSpace),Yt=E.colorSpace===Di||st===Pt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Yt)}e.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment);let $=_(E.image,!1,i.maxTextureSize);$=Nt(E,$);let lt=r.convert(E.format,E.colorSpace),D=r.convert(E.type),Q=w(E.internalFormat,lt,D,E.normalized,E.colorSpace,E.isVideoTexture);fe(it,E);let K,ct=E.mipmaps,rt=E.isVideoTexture!==!0,ot=ut.__version===void 0||et===!0,Ct=at.dataReady,Zt=b(E,$);if(E.isDepthTexture)Q=M(E.format===Li,E.type),ot&&(rt?e.texStorage2D(s.TEXTURE_2D,1,Q,$.width,$.height):e.texImage2D(s.TEXTURE_2D,0,Q,$.width,$.height,0,lt,D,null));else if(E.isDataTexture)if(ct.length>0){rt&&ot&&e.texStorage2D(s.TEXTURE_2D,Zt,Q,ct[0].width,ct[0].height);for(let st=0,Pt=ct.length;st<Pt;st++)K=ct[st],rt?Ct&&e.texSubImage2D(s.TEXTURE_2D,st,0,0,K.width,K.height,lt,D,K.data):e.texImage2D(s.TEXTURE_2D,st,Q,K.width,K.height,0,lt,D,K.data);E.generateMipmaps=!1}else rt?(ot&&e.texStorage2D(s.TEXTURE_2D,Zt,Q,$.width,$.height),Ct&&rn(E,$,lt,D)):e.texImage2D(s.TEXTURE_2D,0,Q,$.width,$.height,0,lt,D,$.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){rt&&ot&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Zt,Q,ct[0].width,ct[0].height,$.depth);for(let st=0,Pt=ct.length;st<Pt;st++)if(K=ct[st],E.format!==Jn)if(lt!==null)if(rt){if(Ct)if(E.layerUpdates.size>0){let Yt=Th(K.width,K.height,E.format,E.type);for(let mt of E.layerUpdates){let ue=K.data.subarray(mt*Yt/K.data.BYTES_PER_ELEMENT,(mt+1)*Yt/K.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,st,0,0,mt,K.width,K.height,1,lt,ue)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,st,0,0,0,K.width,K.height,$.depth,lt,K.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,st,Q,K.width,K.height,$.depth,0,K.data,0,0);else Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else rt?Ct&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,st,0,0,0,K.width,K.height,$.depth,lt,D,K.data):e.texImage3D(s.TEXTURE_2D_ARRAY,st,Q,K.width,K.height,$.depth,0,lt,D,K.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{rt&&ot&&e.texStorage2D(s.TEXTURE_2D,Zt,Q,ct[0].width,ct[0].height);for(let st=0,Pt=ct.length;st<Pt;st++)K=ct[st],E.format!==Jn?lt!==null?rt?Ct&&e.compressedTexSubImage2D(s.TEXTURE_2D,st,0,0,K.width,K.height,lt,K.data):e.compressedTexImage2D(s.TEXTURE_2D,st,Q,K.width,K.height,0,K.data):Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):rt?Ct&&e.texSubImage2D(s.TEXTURE_2D,st,0,0,K.width,K.height,lt,D,K.data):e.texImage2D(s.TEXTURE_2D,st,Q,K.width,K.height,0,lt,D,K.data)}else if(E.isDataArrayTexture)if(rt){if(ot&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Zt,Q,$.width,$.height,$.depth),Ct)if(E.layerUpdates.size>0){let st=Th($.width,$.height,E.format,E.type);for(let Pt of E.layerUpdates){let Yt=$.data.subarray(Pt*st/$.data.BYTES_PER_ELEMENT,(Pt+1)*st/$.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Pt,$.width,$.height,1,lt,D,Yt)}E.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,$.width,$.height,$.depth,lt,D,$.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Q,$.width,$.height,$.depth,0,lt,D,$.data);else if(E.isData3DTexture)rt?(ot&&e.texStorage3D(s.TEXTURE_3D,Zt,Q,$.width,$.height,$.depth),Ct&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,$.width,$.height,$.depth,lt,D,$.data)):e.texImage3D(s.TEXTURE_3D,0,Q,$.width,$.height,$.depth,0,lt,D,$.data);else if(E.isFramebufferTexture){if(ot)if(rt)e.texStorage2D(s.TEXTURE_2D,Zt,Q,$.width,$.height);else{let st=$.width,Pt=$.height;for(let Yt=0;Yt<Zt;Yt++)e.texImage2D(s.TEXTURE_2D,Yt,Q,st,Pt,0,lt,D,null),st>>=1,Pt>>=1}}else if(E.isHTMLTexture){if("texElementImage2D"in s){let st=s.canvas;if(st.hasAttribute("layoutsubtree")||st.setAttribute("layoutsubtree","true"),$.parentNode!==st){st.appendChild($),h.add(E),st.onpaint=Pt=>{let Yt=Pt.changedElements;for(let mt of h)Yt.includes(mt.image)&&(mt.needsUpdate=!0)},st.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,$);else{let Yt=s.RGBA,mt=s.RGBA,ue=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Yt,mt,ue,$)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ct.length>0){if(rt&&ot){let st=Ht(ct[0]);e.texStorage2D(s.TEXTURE_2D,Zt,Q,st.width,st.height)}for(let st=0,Pt=ct.length;st<Pt;st++)K=ct[st],rt?Ct&&e.texSubImage2D(s.TEXTURE_2D,st,0,0,lt,D,K):e.texImage2D(s.TEXTURE_2D,st,Q,lt,D,K);E.generateMipmaps=!1}else if(rt){if(ot){let st=Ht($);e.texStorage2D(s.TEXTURE_2D,Zt,Q,st.width,st.height)}Ct&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,lt,D,$)}else e.texImage2D(s.TEXTURE_2D,0,Q,lt,D,$);v(E)&&E.mipmapsAutoUpdate===!0&&y(it),ut.__version=at.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function bn(P,E,V){if(E.image.length!==6)return;let it=_e(P,E),et=E.source;e.bindTexture(s.TEXTURE_CUBE_MAP,P.__webglTexture,s.TEXTURE0+V);let at=n.get(et);if(et.version!==at.__version||it===!0){e.activeTexture(s.TEXTURE0+V);let ut=Jt.getPrimaries(Jt.workingColorSpace),J=E.colorSpace===Di?null:Jt.getPrimaries(E.colorSpace),$=E.colorSpace===Di||ut===J?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,$);let lt=E.isCompressedTexture||E.image[0].isCompressedTexture,D=E.image[0]&&E.image[0].isDataTexture,Q=[];for(let mt=0;mt<6;mt++)!lt&&!D?Q[mt]=_(E.image[mt],!0,i.maxCubemapSize):Q[mt]=D?E.image[mt].image:E.image[mt],Q[mt]=Nt(E,Q[mt]);let K=Q[0],ct=r.convert(E.format,E.colorSpace),rt=r.convert(E.type),ot=w(E.internalFormat,ct,rt,E.normalized,E.colorSpace),Ct=E.isVideoTexture!==!0,Zt=at.__version===void 0||it===!0,st=et.dataReady,Pt=b(E,K);fe(s.TEXTURE_CUBE_MAP,E);let Yt;if(E.isDepthTexture){if(ot=M(E.format===Li,E.type),Zt)if(Ct)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,ot,K.width,K.height);else for(let mt=0;mt<6;mt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,ot,K.width,K.height,0,ct,rt,null)}else if(lt){Ct&&Zt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Pt,ot,K.width,K.height);for(let mt=0;mt<6;mt++){Yt=Q[mt].mipmaps;for(let ue=0;ue<Yt.length;ue++){let Ke=Yt[ue];E.format!==Jn?ct!==null?Ct?st&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue,0,0,Ke.width,Ke.height,ct,Ke.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue,ot,Ke.width,Ke.height,0,Ke.data):Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ct?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue,0,0,Ke.width,Ke.height,ct,rt,Ke.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue,ot,Ke.width,Ke.height,0,ct,rt,Ke.data)}}}else{if(Yt=E.mipmaps,Ct&&Zt){Yt.length>0&&Pt++;let mt=Ht(Q[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Pt,ot,mt.width,mt.height)}for(let mt=0;mt<6;mt++)if(D){Ct?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,0,0,Q[mt].width,Q[mt].height,ct,rt,Q[mt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,ot,Q[mt].width,Q[mt].height,0,ct,rt,Q[mt].data);for(let ue=0;ue<Yt.length;ue++){let ki=Yt[ue].image[mt].image;Ct?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue+1,0,0,ki.width,ki.height,ct,rt,ki.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue+1,ot,ki.width,ki.height,0,ct,rt,ki.data)}}else{Ct?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,0,0,ct,rt,Q[mt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,ot,ct,rt,Q[mt]);for(let ue=0;ue<Yt.length;ue++){let Ke=Yt[ue];Ct?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue+1,0,0,ct,rt,Ke.image[mt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue+1,ot,ct,rt,Ke.image[mt])}}}v(E)&&E.mipmapsAutoUpdate===!0&&y(s.TEXTURE_CUBE_MAP),at.__version=et.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function Ie(P,E,V,it,et,at){let ut=r.convert(V.format,V.colorSpace),J=r.convert(V.type),$=w(V.internalFormat,ut,J,V.normalized,V.colorSpace),lt=n.get(E),D=n.get(V);if(D.__renderTarget=E,!lt.__hasExternalTextures){let Q=Math.max(1,E.width>>at),K=Math.max(1,E.height>>at);et===s.TEXTURE_3D||et===s.TEXTURE_2D_ARRAY?e.texImage3D(et,at,$,Q,K,E.depth,0,ut,J,null):e.texImage2D(et,at,$,Q,K,0,ut,J,null)}e.bindFramebuffer(s.FRAMEBUFFER,P),pt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,it,et,D.__webglTexture,0,Ce(E)):(et===s.TEXTURE_2D||et>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,it,et,D.__webglTexture,at),e.bindFramebuffer(s.FRAMEBUFFER,null)}function ti(P,E,V){if(s.bindRenderbuffer(s.RENDERBUFFER,P),E.depthBuffer){let it=E.depthTexture,et=it&&it.isDepthTexture?it.type:null,at=M(E.stencilBuffer,et),ut=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;pt(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Ce(E),at,E.width,E.height):V?s.renderbufferStorageMultisample(s.RENDERBUFFER,Ce(E),at,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,at,E.width,E.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ut,s.RENDERBUFFER,P)}else{let it=E.textures;for(let et=0;et<it.length;et++){let at=it[et],ut=r.convert(at.format,at.colorSpace),J=r.convert(at.type),$=w(at.internalFormat,ut,J,at.normalized,at.colorSpace);pt(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Ce(E),$,E.width,E.height):V?s.renderbufferStorageMultisample(s.RENDERBUFFER,Ce(E),$,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,$,E.width,E.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Ze(P,E,V){let it=E.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,P),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let et=n.get(E.depthTexture);et.__renderTarget=E;let at=it?E.depthTexture.image[0]:E.depthTexture.image;(!et.__webglTexture||at.width!==E.width||at.height!==E.height)&&(at.width=E.width,at.height=E.height,E.depthTexture.needsUpdate=!0),it?_t(E.depthTexture,0):xt(E.depthTexture,0);let ut=et.__webglTexture,J=Ce(E),$=it?s.TEXTURE_CUBE_MAP_POSITIVE_X+V:s.TEXTURE_2D,lt=E.depthTexture.format===Li?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(E.depthTexture.format===wi)pt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,lt,$,ut,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,lt,$,ut,0);else if(E.depthTexture.format===Li)pt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,lt,$,ut,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,lt,$,ut,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Nn(P){let E=n.get(P),V=P.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==P.depthTexture){let it=P.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),it){let et=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,it.removeEventListener("dispose",et)};it.addEventListener("dispose",et),E.__depthDisposeCallback=et}E.__boundDepthTexture=it}if(P.depthTexture&&!E.__autoAllocateDepthBuffer)if(V)for(let it=0;it<6;it++)Ze(E.__webglFramebuffer[it],P,it);else P.texture.mipmaps.length>0?Ze(E.__webglFramebuffer[0],P,0):Ze(E.__webglFramebuffer,P,0);else if(V){E.__webglDepthbuffer=[];for(let it=0;it<6;it++)if(e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[it]),E.__webglDepthbuffer[it]===void 0)E.__webglDepthbuffer[it]=s.createRenderbuffer(),ti(E.__webglDepthbuffer[it],P,!1);else{let et=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,at=E.__webglDepthbuffer[it];s.bindRenderbuffer(s.RENDERBUFFER,at),s.framebufferRenderbuffer(s.FRAMEBUFFER,et,s.RENDERBUFFER,at)}}else if(P.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=s.createRenderbuffer(),ti(E.__webglDepthbuffer,P,!1);else{let et=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,at=E.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,at),s.framebufferRenderbuffer(s.FRAMEBUFFER,et,s.RENDERBUFFER,at)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Fn(P,E,V){let it=n.get(P);E!==void 0&&Ie(it.__webglFramebuffer,P,P.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),V!==void 0&&Nn(P)}function On(P){let E=P.texture,V=n.get(P),it=n.get(E);P.addEventListener("dispose",N),L(P);let et=P.textures,at=P.isWebGLCubeRenderTarget===!0,ut=et.length>1;if(ut||(it.__webglTexture===void 0&&(it.__webglTexture=s.createTexture()),it.__version=E.version,a.memory.textures++),at){V.__webglFramebuffer=[];for(let J=0;J<6;J++)if(E.mipmaps.length>0){V.__webglFramebuffer[J]=[];for(let $=0;$<E.mipmaps.length;$++)V.__webglFramebuffer[J][$]=s.createFramebuffer()}else V.__webglFramebuffer[J]=s.createFramebuffer()}else{if(E.mipmaps.length>0){V.__webglFramebuffer=[];for(let J=0;J<E.mipmaps.length;J++)V.__webglFramebuffer[J]=s.createFramebuffer()}else V.__webglFramebuffer=s.createFramebuffer();if(ut)for(let J=0,$=et.length;J<$;J++){let lt=n.get(et[J]);lt.__webglTexture===void 0&&(lt.__webglTexture=s.createTexture(),a.memory.textures++)}if(P.samples>0&&pt(P)===!1){V.__webglMultisampledFramebuffer=s.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let J=0;J<et.length;J++){let $=et[J];V.__webglColorRenderbuffer[J]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,V.__webglColorRenderbuffer[J]);let lt=r.convert($.format,$.colorSpace),D=r.convert($.type),Q=w($.internalFormat,lt,D,$.normalized,$.colorSpace,P.isXRRenderTarget===!0),K=Ce(P);s.renderbufferStorageMultisample(s.RENDERBUFFER,K,Q,P.width,P.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+J,s.RENDERBUFFER,V.__webglColorRenderbuffer[J])}s.bindRenderbuffer(s.RENDERBUFFER,null),P.depthBuffer&&(V.__webglDepthRenderbuffer=s.createRenderbuffer(),ti(V.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(at){e.bindTexture(s.TEXTURE_CUBE_MAP,it.__webglTexture),fe(s.TEXTURE_CUBE_MAP,E);for(let J=0;J<6;J++)if(E.mipmaps.length>0)for(let $=0;$<E.mipmaps.length;$++)Ie(V.__webglFramebuffer[J][$],P,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+J,$);else Ie(V.__webglFramebuffer[J],P,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);v(E)?y(s.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}else if(ut){for(let J=0,$=et.length;J<$;J++){let lt=et[J],D=n.get(lt),Q=s.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(Q=P.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(Q,D.__webglTexture),fe(Q,lt),Ie(V.__webglFramebuffer,P,lt,s.COLOR_ATTACHMENT0+J,Q,0),v(lt)&&y(Q)}e.unbindTexture()}else{let J=s.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(J=P.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(J,it.__webglTexture),fe(J,E),E.mipmaps.length>0)for(let $=0;$<E.mipmaps.length;$++)Ie(V.__webglFramebuffer[$],P,E,s.COLOR_ATTACHMENT0,J,$);else Ie(V.__webglFramebuffer,P,E,s.COLOR_ATTACHMENT0,J,0);v(E)?y(J):E.mipmaps.length>0&&s.texParameteri(J,s.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}P.depthBuffer&&Nn(P)}function z(P){let E=P.textures;for(let V=0,it=E.length;V<it;V++){let et=E[V];if(v(et)&&et.mipmapsAutoUpdate===!0){let at=S(P),ut=n.get(et).__webglTexture;e.bindTexture(at,ut),y(at),e.unbindTexture()}}}let Un=[];function Re(P){if(P.samples>0){if(pt(P)===!1){let E=P.textures,V=P.width,it=P.height,et=s.COLOR_BUFFER_BIT,at=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=n.get(P),J=E.length>1;if(J)for(let lt=0;lt<E.length;lt++)e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let lt=0;lt<E.length;lt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(et|=s.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(et|=s.STENCIL_BUFFER_BIT)),J){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ut.__webglColorRenderbuffer[lt]);let D=n.get(E[lt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,D,0)}s.blitFramebuffer(0,0,V,it,0,0,V,it,et,s.NEAREST),l===!0&&(Un.length=0,Un.push(s.COLOR_ATTACHMENT0+lt),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&Un.push(at),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Un))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),J)for(let lt=0;lt<E.length;lt++){e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.RENDERBUFFER,ut.__webglColorRenderbuffer[lt]);let D=n.get(E[lt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.TEXTURE_2D,D,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&l){let E=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[E])}}}function Ce(P){return Math.min(i.maxSamples,P.samples)}function pt(P){let E=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function We(P){let E=a.render.frame;f.get(P)!==E&&(f.set(P,E),P.update())}function Nt(P,E){let V=P.colorSpace,it=P.format,et=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||V!==Ir&&V!==Di&&(Jt.getTransfer(V)===ce?(it!==Jn||et!==dn)&&Ft("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):kt("WebGLTextures: Unsupported texture color space:",V)),E}function Ht(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=Wt,this.resetTextureUnits=tt,this.getTextureUnits=nt,this.setTextureUnits=yt,this.setTexture2D=xt,this.setTexture2DArray=bt,this.setTexture3D=Dt,this.setTextureCube=_t,this.rebindTextures=Fn,this.setupRenderTarget=On,this.updateRenderTargetMipmap=z,this.updateMultisampleRenderTarget=Re,this.setupDepthRenderbuffer=Nn,this.setupFrameBufferTexture=Ie,this.useMultisampledRTT=pt,this.dispose=G}function z1(s,t){function e(n,i=Di){let r,a=Jt.getTransfer(i);if(n===dn)return s.UNSIGNED_BYTE;if(n===Yo)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Zo)return s.UNSIGNED_SHORT_5_5_5_1;if(n===dh)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===ph)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===fh)return s.BYTE;if(n===uh)return s.SHORT;if(n===nr)return s.UNSIGNED_SHORT;if(n===qo)return s.INT;if(n===Kn)return s.UNSIGNED_INT;if(n===Gn)return s.FLOAT;if(n===Ge)return s.HALF_FLOAT;if(n===mh)return s.ALPHA;if(n===gh)return s.RGB;if(n===Jn)return s.RGBA;if(n===wi)return s.DEPTH_COMPONENT;if(n===Li)return s.DEPTH_STENCIL;if(n===ir)return s.RED;if(n===Ko)return s.RED_INTEGER;if(n===es)return s.RG;if(n===Jo)return s.RG_INTEGER;if(n===$o)return s.RGBA_INTEGER;if(n===aa||n===oa||n===la||n===ca)if(a===ce)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===aa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===oa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===la)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ca)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===aa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===oa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===la)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ca)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===jo||n===Qo||n===tl||n===el)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===jo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Qo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===tl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===el)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===nl||n===il||n===sl||n===rl||n===al||n===ha||n===ol)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===nl||n===il)return a===ce?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===sl)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===rl)return r.COMPRESSED_R11_EAC;if(n===al)return r.COMPRESSED_SIGNED_R11_EAC;if(n===ha)return r.COMPRESSED_RG11_EAC;if(n===ol)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===ll||n===cl||n===hl||n===fl||n===ul||n===dl||n===pl||n===ml||n===gl||n===xl||n===_l||n===vl||n===yl||n===Ml)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ll)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===cl)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===hl)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===fl)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ul)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===dl)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===pl)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ml)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===gl)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===xl)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===_l)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===vl)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===yl)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ml)return a===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Sl||n===bl||n===wl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Sl)return a===ce?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===bl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===wl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===El||n===Tl||n===fa||n===Al)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===El)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Tl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===fa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Al)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ys?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var B1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,k1=`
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

}`,kh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Hr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new me({vertexShader:B1,fragmentShader:k1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new pe(new Ci(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Gh=class extends ii{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,f=null,h=null,u=null,d=null,p=null,x=typeof XRWebGLBinding<"u",g=new kh,m={},_=e.getContextAttributes(),v=null,y=null,S=[],w=[],M=new Lt,b=null,L=null,R=new je;R.viewport=new de;let I=new je;I.viewport=new de;let N=[R,I],B=new ko,C=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let xt=S[j];return xt===void 0&&(xt=new qs,S[j]=xt),xt.getTargetRaySpace()},this.getControllerGrip=function(j){let xt=S[j];return xt===void 0&&(xt=new qs,S[j]=xt),xt.getGripSpace()},this.getHand=function(j){let xt=S[j];return xt===void 0&&(xt=new qs,S[j]=xt),xt.getHandSpace()};function q(j){let xt=w.indexOf(j.inputSource);if(xt===-1)return;let bt=S[xt];bt!==void 0&&(bt.update(j.inputSource,j.frame,c||a),bt.dispatchEvent({type:j.type,data:j.inputSource}))}function k(){i.removeEventListener("select",q),i.removeEventListener("selectstart",q),i.removeEventListener("selectend",q),i.removeEventListener("squeeze",q),i.removeEventListener("squeezestart",q),i.removeEventListener("squeezeend",q),i.removeEventListener("end",k),i.removeEventListener("inputsourceschange",Y);for(let j=0;j<S.length;j++){let xt=w[j];xt!==null&&(w[j]=null,S[j].disconnect(xt))}C=null,G=null,g.reset();for(let j in m)delete m[j];if(t.setRenderTarget(v),d=null,u=null,h=null,i=null,y=null,Wt.stop(),n.isPresenting=!1,t.setPixelRatio(b),t.setSize(M.width,M.height,!1),L!==null){let j=L.camera;j.fov=L.fov,j.zoom=L.zoom,j.updateProjectionMatrix(),L=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,n.isPresenting===!0&&Ft("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){o=j,n.isPresenting===!0&&Ft("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(j){c=j},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(i,e)),h},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(j){if(i=j,i!==null){if(v=t.getRenderTarget(),i.addEventListener("select",q),i.addEventListener("selectstart",q),i.addEventListener("selectend",q),i.addEventListener("squeeze",q),i.addEventListener("squeezestart",q),i.addEventListener("squeezeend",q),i.addEventListener("end",k),i.addEventListener("inputsourceschange",Y),_.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(M),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let bt=null,Dt=null,_t=null;_.depth&&(_t=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,bt=_.stencil?Li:wi,Dt=_.stencil?ys:Kn);let qt={colorFormat:e.RGBA8,depthFormat:_t,scaleFactor:r};h=this.getBinding(),u=h.createProjectionLayer(qt),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),y=new Fe(u.textureWidth,u.textureHeight,{format:Jn,type:dn,depthTexture:new Ri(u.textureWidth,u.textureHeight,Dt,void 0,void 0,void 0,void 0,void 0,void 0,bt),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let bt={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,e,bt),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new Fe(d.framebufferWidth,d.framebufferHeight,{format:Jn,type:dn,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),Wt.setContext(i),Wt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function Y(j){for(let xt=0;xt<j.removed.length;xt++){let bt=j.removed[xt],Dt=w.indexOf(bt);Dt>=0&&(w[Dt]=null,S[Dt].disconnect(bt))}for(let xt=0;xt<j.added.length;xt++){let bt=j.added[xt],Dt=w.indexOf(bt);if(Dt===-1){for(let qt=0;qt<S.length;qt++)if(qt>=w.length){w.push(bt),Dt=qt;break}else if(w[qt]===null){w[qt]=bt,Dt=qt;break}if(Dt===-1)break}let _t=S[Dt];_t&&_t.connect(bt)}}function X(j,xt){xt===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(xt.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(i===null)return;let xt=j.near,bt=j.far;g.texture!==null&&(g.depthNear>0&&(xt=g.depthNear),g.depthFar>0&&(bt=g.depthFar)),B.near=I.near=R.near=xt,B.far=I.far=R.far=bt,(C!==B.near||G!==B.far)&&(i.updateRenderState({depthNear:B.near,depthFar:B.far}),C=B.near,G=B.far),B.layers.mask=j.layers.mask|6,R.layers.mask=B.layers.mask&-5,I.layers.mask=B.layers.mask&-3;let Dt=j.parent,_t=B.cameras;X(B,Dt);for(let qt=0;qt<_t.length;qt++)X(_t[qt],Dt);B.projectionMatrix.copy(R.projectionMatrix),B.projectionMatrixInverse.copy(R.projectionMatrixInverse),L===null&&j.isPerspectiveCamera&&(L={camera:j,fov:j.fov,zoom:j.zoom}),tt(j,B,Dt)};function tt(j,xt,bt){bt===null?j.matrix.copy(xt.matrixWorld):(j.matrix.copy(bt.matrixWorld),j.matrix.invert(),j.matrix.multiply(xt.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(xt.projectionMatrix),j.projectionMatrixInverse.copy(xt.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=_o*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return B},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(j){l=j,u!==null&&(u.fixedFoveation=j),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=j)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(B)},this.getCameraTexture=function(j){return m[j]};let nt=null;function yt(j,xt){if(f=xt.getViewerPose(c||a),p=xt,f!==null){let bt=f.views;d!==null&&(t.setRenderTargetFramebuffer(y,d.framebuffer),t.setRenderTarget(y));let Dt=!1;bt.length!==B.cameras.length&&(B.cameras.length=0,Dt=!0);for(let Ot=0;Ot<bt.length;Ot++){let fe=bt[Ot],_e=null;if(d!==null)_e=d.getViewport(fe);else{let rn=h.getViewSubImage(u,fe);_e=rn.viewport,Ot===0&&(t.setRenderTargetTextures(y,rn.colorTexture,rn.depthStencilTexture),t.setRenderTarget(y))}let Qt=N[Ot];Qt===void 0&&(Qt=new je,Qt.layers.enable(Ot),Qt.viewport=new de,N[Ot]=Qt),Qt.matrix.fromArray(fe.transform.matrix),Qt.matrix.decompose(Qt.position,Qt.quaternion,Qt.scale),Qt.projectionMatrix.fromArray(fe.projectionMatrix),Qt.projectionMatrixInverse.copy(Qt.projectionMatrix).invert(),Qt.viewport.set(_e.x,_e.y,_e.width,_e.height),Ot===0&&(B.matrix.copy(Qt.matrix),B.matrix.decompose(B.position,B.quaternion,B.scale)),Dt===!0&&B.cameras.push(Qt)}let _t=i.enabledFeatures;if(_t&&_t.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){h=n.getBinding();let Ot=h.getDepthInformation(bt[0]);Ot&&Ot.isValid&&Ot.texture&&g.init(Ot,i.renderState)}if(_t&&_t.includes("camera-access")&&x){t.state.unbindTexture(),h=n.getBinding();for(let Ot=0;Ot<bt.length;Ot++){let fe=bt[Ot].camera;if(fe){let _e=m[fe];_e||(_e=new Hr,m[fe]=_e);let Qt=h.getCameraImage(fe);_e.sourceTexture=Qt}}}}for(let bt=0;bt<S.length;bt++){let Dt=w[bt],_t=S[bt];Dt!==null&&_t!==void 0&&_t.update(Dt,xt,c||a)}nt&&nt(j,xt),xt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:xt}),p=null}let Wt=new dd;Wt.setAnimationLoop(yt),this.setAnimationLoop=function(j){nt=j},this.dispose=function(){}}},G1=new le,bd=new Gt;bd.set(-1,0,0,0,1,0,0,0,1);function H1(s,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,bh(s)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function i(g,m,_,v,y){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),h(g,m)):m.isMeshPhongMaterial?(r(g,m),f(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),u(g,m),m.isMeshPhysicalMaterial&&d(g,m,y)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,_,v):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===on&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===on&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let _=t.get(m),v=_.envMap,y=_.envMapRotation;v&&(g.envMap.value=v,g.envMapRotation.value.setFromMatrix4(G1.makeRotationFromEuler(y)).transpose(),v.isCubeTexture&&v.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(bd),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,_,v){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*_,g.scale.value=v*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function f(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function h(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function u(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,_){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===on&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=_.texture,g.transmissionSamplerSize.value.set(_.width,_.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let _=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(_.matrixWorld),g.nearDistance.value=_.shadow.camera.near,g.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function V1(s,t,e,n){let i={},r={};function a(_,v){let y=v.program;n.uniformBlockBinding(_,y,i[_.id])}function o(_,v){let y=i[_.id];y===void 0&&(p(_),y=l(_),i[_.id]=y,_.addEventListener("dispose",g));let S=v.program;n.updateUBOMapping(_,S);let w=t.render.frame;r[_.id]!==w&&(c(_),r[_.id]=w)}function l(_){let v=s.createBuffer(),y=_.__size,S=_.usage;return s.bindBuffer(s.UNIFORM_BUFFER,v),s.bufferData(s.UNIFORM_BUFFER,y,S),s.bindBuffer(s.UNIFORM_BUFFER,null),v}function c(_){let v=i[_.id],y=_.uniforms,S=_.__cache;s.bindBuffer(s.UNIFORM_BUFFER,v);for(let w=0,M=y.length;w<M;w++){let b=y[w];if(Array.isArray(b))for(let L=0,R=b.length;L<R;L++)f(b[L],w,L,S);else f(b,w,0,S)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(_,v,y,S){if(u(_,v,y,S)===!0){let w=_.__offset,M=_.value;if(Array.isArray(M)){let b=0;for(let L=0;L<M.length;L++){let R=M[L],I=x(R,!0);h(R,_.__data,b),b+=I.storage/Float32Array.BYTES_PER_ELEMENT}}else h(M,_.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,w,_.__data)}}function h(_,v,y){typeof _=="number"||typeof _=="boolean"?v[y]=_:_.isMatrix3?(v[y]=_.elements[0],v[y+1]=_.elements[1],v[y+2]=_.elements[2],v[y+3]=0,v[y+4]=_.elements[3],v[y+5]=_.elements[4],v[y+6]=_.elements[5],v[y+7]=0,v[y+8]=_.elements[6],v[y+9]=_.elements[7],v[y+10]=_.elements[8],v[y+11]=0):ArrayBuffer.isView(_)?v.set(_.subarray(0,v.length-y),y):_.toArray(v,y)}function u(_,v,y,S){let w=_.value,M=v+"_"+y;if(Array.isArray(w)){S[M]===void 0&&(S[M]=[]);let b=S[M],L=!1;for(let R=0;R<w.length;R++)d(w[R],b,R)===!0&&(L=!0);return L}return d(w,S,M)}function d(_,v,y){if(v[y]===void 0)return typeof _=="number"||typeof _=="boolean"?v[y]=_:ArrayBuffer.isView(_)?v[y]=_.slice():v[y]=_.clone(),!0;{let S=v[y];if(typeof _=="number"||typeof _=="boolean"){if(S!==_)return v[y]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(S.equals(_)===!1)return S.copy(_),!0}}return!1}function p(_){let v=_.uniforms,y=0,S=16;for(let M=0,b=v.length;M<b;M++){let L=Array.isArray(v[M])?v[M]:[v[M]];for(let R=0,I=L.length;R<I;R++){let N=L[R],B=Array.isArray(N.value)?N.value:[N.value],C=Array.isArray(v[M])||Array.isArray(N.value),G=y;for(let k=0,Y=B.length;k<Y;k++){let X=B[k],tt=x(X,C),nt=y%S,yt=nt%tt.boundary,Wt=nt+yt;y+=yt,Wt!==0&&S-Wt<tt.storage&&(y+=S-Wt),k===0&&(G=y),y+=tt.storage}let q=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new q((y-G)/Float32Array.BYTES_PER_ELEMENT),N.__offset=G}}let w=y%S;return w>0&&(y+=S-w),_.__size=y,_.__cache={},this}function x(_,v){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=16,y.storage=48):_.isMatrix4?(y.boundary=16,y.storage=64):_.isTexture?Ft("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(y.boundary=16,y.storage=_.byteLength):Ft("WebGLRenderer: Unsupported uniform value type.",_),v===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function g(_){let v=_.target;v.removeEventListener("dispose",g),s.deleteBuffer(i[v.id]),delete i[v.id],delete r[v.id]}function m(){for(let _ in i)s.deleteBuffer(i[_]);i={},r={}}return{bind:a,update:o,dispose:m}}var W1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ci=null;function X1(){return ci===null&&(ci=new Ai(W1,16,16,es,Ge),ci.name="DFG_LUT",ci.minFilter=Oe,ci.magFilter=Oe,ci.wrapS=ni,ci.wrapT=ni,ci.generateMipmaps=!1,ci.needsUpdate=!0),ci}var Pl=class{constructor(t={}){let{canvas:e=zu(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:u=!1,outputBufferType:d=dn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let x=d,g=new Set([$o,Jo,Ko]),m=new Set([dn,Kn,nr,ys,Yo,Zo]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},S=null,w=null,M=[],b=[],L=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=li,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,I=!1,N=null,B=null,C=null,G=null;this._outputColorSpace=ke;let q=0,k=0,Y=null,X=-1,tt=null,nt=new de,yt=new de,Wt=null,j=new ft(0),xt=0,bt=e.width,Dt=e.height,_t=1,qt=null,Ue=null,Ot=new de(0,0,bt,Dt),fe=new de(0,0,bt,Dt),_e=!1,Qt=new Ji,rn=new So,Ve=!1,bn=!1,Ie=new le,ti=new U,Ze=new de,Nn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Fn=!1;function On(){return Y===null?_t:1}let z=n;function Un(T,F){return e.getContext(T,F)}let Re,Ce,pt,We,Nt,Ht,P,E,V,it,et,at,ut,J,$,lt,D,Q,K,ct,rt,ot,Ct;try{let T={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:f,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Pt,!1),e.addEventListener("webglcontextrestored",Yt,!1),e.addEventListener("webglcontextcreationerror",mt,!1),z===null){let F="webgl2";if(z=Un(F,T),z===null)throw Un(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Zt()}catch(T){throw e.removeEventListener("webglcontextlost",Pt,!1),e.removeEventListener("webglcontextrestored",Yt,!1),e.removeEventListener("webglcontextcreationerror",mt,!1),kt("WebGLRenderer: "+T.message),T}function Zt(){Re=new nx(z),Re.init(),rt=new z1(z,Re),Ce=new Xg(z,Re,t,rt),pt=new O1(z,Re),Ce.reversedDepthBuffer&&u&&pt.buffers.depth.setReversed(!0),B=z.createFramebuffer(),C=z.createFramebuffer(),G=z.createFramebuffer(),We=new rx(z),Nt=new S1,Ht=new U1(z,Re,pt,Nt,Ce,rt,We),P=new ex(R),E=new op(z),ot=new Vg(z,E),V=new ix(z,E,We,ot),it=new ox(z,V,E,ot,We),Q=new ax(z,Ce,Ht),$=new qg(Nt),et=new M1(R,P,Re,Ce,ot,$),at=new H1(R,Nt),ut=new w1,J=new I1(Re),D=new Hg(R,P,pt,it,p,l),lt=new F1(R,it,Ce),Ct=new V1(z,We,Ce,pt),K=new Wg(z,Re,We),ct=new sx(z,Re,We),We.programs=et.programs,R.capabilities=Ce,R.extensions=Re,R.properties=Nt,R.renderLists=ut,R.shadowMap=lt,R.state=pt,R.info=We}x!==dn&&(L=new cx(x,e.width,e.height,o,i,r));let st=new Gh(R,z);this.xr=st,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let T=Re.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=Re.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return _t},this.setPixelRatio=function(T){T!==void 0&&(_t=T,this.setSize(bt,Dt,!1))},this.getSize=function(T){return T.set(bt,Dt)},this.setSize=function(T,F,Z=!0){if(st.isPresenting){Ft("WebGLRenderer: Can't change size while VR device is presenting.");return}bt=T,Dt=F,e.width=Math.floor(T*_t),e.height=Math.floor(F*_t),Z===!0&&(e.style.width=T+"px",e.style.height=F+"px"),L!==null&&L.setSize(e.width,e.height),this.setViewport(0,0,T,F)},this.getDrawingBufferSize=function(T){return T.set(bt*_t,Dt*_t).floor()},this.setDrawingBufferSize=function(T,F,Z){bt=T,Dt=F,_t=Z,e.width=Math.floor(T*Z),e.height=Math.floor(F*Z),this.setViewport(0,0,T,F)},this.setEffects=function(T){if(x===dn){kt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let F=0;F<T.length;F++)if(T[F].isOutputPass===!0){Ft("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}L.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(nt)},this.getViewport=function(T){return T.copy(Ot)},this.setViewport=function(T,F,Z,H){T.isVector4?Ot.set(T.x,T.y,T.z,T.w):Ot.set(T,F,Z,H),pt.viewport(nt.copy(Ot).multiplyScalar(On()).round())},this.getScissor=function(T){return T.copy(fe)},this.setScissor=function(T,F,Z,H){T.isVector4?fe.set(T.x,T.y,T.z,T.w):fe.set(T,F,Z,H),pt.scissor(yt.copy(fe).multiplyScalar(On()).round())},this.getScissorTest=function(){return _e},this.setScissorTest=function(T){pt.setScissorTest(_e=T)},this.setOpaqueSort=function(T){qt=T},this.setTransparentSort=function(T){Ue=T},this.getClearColor=function(T){return T.copy(D.getClearColor())},this.setClearColor=function(){D.setClearColor(...arguments)},this.getClearAlpha=function(){return D.getClearAlpha()},this.setClearAlpha=function(){D.setClearAlpha(...arguments)},this.clear=function(T=!0,F=!0,Z=!0){let H=0;if(T){let W=!1;if(Y!==null){let dt=Y.texture.format;W=g.has(dt)}if(W){let dt=Y.texture.type,St=m.has(dt),ht=D.getClearColor(),vt=D.getClearAlpha(),At=ht.r,Xt=ht.g,te=ht.b;St?(_[0]=At,_[1]=Xt,_[2]=te,_[3]=vt,z.clearBufferuiv(z.COLOR,0,_)):(v[0]=At,v[1]=Xt,v[2]=te,v[3]=vt,z.clearBufferiv(z.COLOR,0,v))}else H|=z.COLOR_BUFFER_BIT}F&&(H|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Z&&(H|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&z.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),N=T},this.dispose=function(){e.removeEventListener("webglcontextlost",Pt,!1),e.removeEventListener("webglcontextrestored",Yt,!1),e.removeEventListener("webglcontextcreationerror",mt,!1),D.dispose(),ut.dispose(),J.dispose(),Ht.dispose(),Nt.dispose(),P.dispose(),it.dispose(),V.dispose(),ot.dispose(),Ct.dispose(),et.dispose(),st.dispose(),st.removeEventListener("sessionstart",vf),st.removeEventListener("sessionend",yf),os.stop()};function Pt(T){T.preventDefault(),Mh("WebGLRenderer: Context Lost."),I=!0}function Yt(){Mh("WebGLRenderer: Context Restored."),I=!1;let T=We.autoReset,F=lt.enabled,Z=lt.autoUpdate,H=lt.needsUpdate,W=lt.type;Zt(),We.autoReset=T,lt.enabled=F,lt.autoUpdate=Z,lt.needsUpdate=H,lt.type=W}function mt(T){kt("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function ue(T){let F=T.target;F.removeEventListener("dispose",ue),Ke(F)}function Ke(T){ki(T),Nt.remove(T)}function ki(T){let F=Nt.get(T).programs;F!==void 0&&(F.forEach(function(Z){et.releaseProgram(Z)}),T.isShaderMaterial&&et.releaseShaderCache(T))}this.renderBufferDirect=function(T,F,Z,H,W,dt){F===null&&(F=Nn);let St=W.isMesh&&W.matrixWorld.determinantAffine()<0,ht=_0(T,F,Z,H,W);pt.setMaterial(H,St);let vt=Z.index,At=1;if(H.wireframe===!0){if(vt=V.getWireframeAttribute(Z),vt===void 0)return;At=2}let Xt=Z.drawRange,te=Z.attributes.position,wt=Xt.start*At,ee=(Xt.start+Xt.count)*At;dt!==null&&(wt=Math.max(wt,dt.start*At),ee=Math.min(ee,(dt.start+dt.count)*At)),vt!==null?(wt=Math.max(wt,0),ee=Math.min(ee,vt.count)):te!=null&&(wt=Math.max(wt,0),ee=Math.min(ee,te.count));let ze=ee-wt;if(ze<0||ze===1/0)return;ot.setup(W,H,ht,Z,vt);let be,ve=K;if(vt!==null&&(be=E.get(vt),ve=ct,ve.setIndex(be)),W.isMesh)H.wireframe===!0?(pt.setLineWidth(H.wireframeLinewidth*On()),ve.setMode(z.LINES)):ve.setMode(z.TRIANGLES);else if(W.isLine){let ln=H.linewidth;ln===void 0&&(ln=1),pt.setLineWidth(ln*On()),W.isLineSegments?ve.setMode(z.LINES):W.isLineLoop?ve.setMode(z.LINE_LOOP):ve.setMode(z.LINE_STRIP)}else W.isPoints?ve.setMode(z.POINTS):W.isSprite&&ve.setMode(z.TRIANGLES);if(W.isBatchedMesh)if(Re.get("WEBGL_multi_draw"))ve.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let ln=W._multiDrawStarts,Et=W._multiDrawCounts,gn=W._multiDrawCount,he=vt?E.get(vt).bytesPerElement:1,ls=Nt.get(H).currentProgram.getUniforms();for(let cn=0;cn<gn;cn++)ls.setValue(z,"_gl_DrawID",cn),ve.render(ln[cn]/he,Et[cn])}else if(W.isInstancedMesh)ve.renderInstances(wt,ze,W.count);else if(Z.isInstancedBufferGeometry){let ln=Z._maxInstanceCount!==void 0?Z._maxInstanceCount:1/0,Et=Math.min(Z.instanceCount,ln);ve.renderInstances(wt,ze,Et)}else ve.render(wt,ze)};function _f(T,F,Z,H){N!==null&&T.isNodeMaterial&&N.setObject(H,T),Ve===!0&&$.setState(T,Z,!1),T.transparent===!0&&T.side===un&&T.forceSinglePass===!1?(T.side=on,T.needsUpdate=!0,yr(T,F,H),T.side=Zn,T.needsUpdate=!0,yr(T,F,H),T.side=un):yr(T,F,H)}this.compile=function(T,F,Z=null){Z===null&&(Z=T),N!==null&&N.renderStart(T,F,Z),w=J.get(Z),w.init(F),b.push(w),Z.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(w.pushLight(W),W.castShadow&&w.pushShadow(W))}),T!==Z&&T.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(w.pushLight(W),W.castShadow&&w.pushShadow(W))}),w.setupLights(),N!==null&&N.updateLights(w.state.lightsArray),bn=this.localClippingEnabled,Ve=$.init(this.clippingPlanes,bn),Ve===!0&&$.setGlobalState(this.clippingPlanes,F),N!==null&&lt.render(w.state.shadowsArray,Z,F);let H=new Set;return T.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let dt=W.material;if(dt)if(Array.isArray(dt))for(let St=0;St<dt.length;St++){let ht=dt[St];_f(ht,Z,F,W),H.add(ht)}else _f(dt,Z,F,W),H.add(dt)}),w=b.pop(),N!==null&&N.renderEnd(),H},this.compileAsync=function(T,F,Z=null){let H=this.compile(T,F,Z);return new Promise(W=>{function dt(){if(H.forEach(function(St){let vt=Nt.get(St).currentProgram;(vt===void 0||vt.isReady())&&H.delete(St)}),H.size===0){W(T);return}setTimeout(dt,10)}Re.get("KHR_parallel_shader_compile")!==null?dt():setTimeout(dt,10)})};let wc=null;function g0(T){wc&&wc(T)}function vf(){os.stop()}function yf(){os.start()}let os=new dd;os.setAnimationLoop(g0),typeof self<"u"&&os.setContext(self),this.setAnimationLoop=function(T){wc=T,st.setAnimationLoop(T),T===null?os.stop():os.start()},st.addEventListener("sessionstart",vf),st.addEventListener("sessionend",yf),this.render=function(T,F){if(F!==void 0&&F.isCamera!==!0){kt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;N!==null&&N.renderStart(T,F);let Z=st.enabled===!0&&st.isPresenting===!0,H=L!==null&&(Y===null||Z)&&L.begin(R,Y);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),st.enabled===!0&&st.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(st.cameraAutoUpdate===!0&&st.updateCamera(F),F=st.getCamera()),T.isScene===!0&&T.onBeforeRender(R,T,F,Y),w=J.get(T,b.length),w.init(F),w.state.textureUnits=Ht.getTextureUnits(),b.push(w),Ie.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?rn.setFromArrayCamera(F):Qt.setFromProjectionMatrix(Ie,Bn,F.reversedDepth),bn=this.localClippingEnabled,Ve=$.init(this.clippingPlanes,bn),S=ut.get(T,M.length),S.init(),M.push(S),this.info.render.frame++,st.enabled===!0&&st.isPresenting===!0){let St=R.xr.getDepthSensingMesh();St!==null&&Ec(St,F,-1/0,R.sortObjects)}Ec(T,F,0,R.sortObjects),S.finish(),N!==null&&N.updateLights(w.state.lightsArray),R.sortObjects===!0&&S.sort(qt,Ue),Fn=st.enabled===!1||st.isPresenting===!1||st.hasDepthSensing()===!1,Fn&&D.addToRenderList(S,T),this.info.autoReset===!0&&this.info.reset(),Ve===!0&&$.beginShadows();let W=w.state.shadowsArray;if(lt.render(W,T,F),Ve===!0&&$.endShadows(),(H&&L.hasRenderPass())===!1){let St=S.opaque,ht=S.transmissive;if(w.setupLights(),F.isArrayCamera){let vt=F.cameras;if(ht.length>0)for(let At=0,Xt=vt.length;At<Xt;At++){let te=vt[At];Sf(St,ht,T,te)}Fn&&D.render(T);for(let At=0,Xt=vt.length;At<Xt;At++){let te=vt[At];Mf(S,T,te,te.viewport)}}else ht.length>0&&Sf(St,ht,T,F),Fn&&D.render(T),Mf(S,T,F)}Y!==null&&k===0&&(Ht.updateMultisampleRenderTarget(Y),Ht.updateRenderTargetMipmap(Y)),H&&L.end(R),T.isScene===!0&&T.onAfterRender(R,T,F),ot.resetDefaultState(),X=-1,tt=null,b.pop(),b.length>0?(w=b[b.length-1],Ht.setTextureUnits(w.state.textureUnits),Ve===!0&&$.setGlobalState(R.clippingPlanes,w.state.camera)):w=null,M.pop(),M.length>0?S=M[M.length-1]:S=null,N!==null&&N.renderEnd()};function Ec(T,F,Z,H){if(T.visible===!1)return;if(T.layers.test(F.layers)){if(T.isGroup)Z=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(F);else if(T.isLight)w.pushLight(T),T.castShadow&&w.pushShadow(T);else if(T.isSprite){let St=F.isArrayCamera?rn:Qt;if(!T.frustumCulled||T.intersectsFrustum(St)){H&&Ze.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Ie);let ht=it.update(T),vt=T.material;vt.visible&&S.push(T,ht,vt,Z,Ze.z,null,F)}}else if(T.isMesh||T.isLine||T.isPoints){let St=F.isArrayCamera?rn:Qt;if(!T.frustumCulled||T.intersectsFrustum(St)){let ht=it.update(T),vt=T.material;if(H&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Ze.copy(T.boundingSphere.center)):(ht.boundingSphere===null&&ht.computeBoundingSphere(),Ze.copy(ht.boundingSphere.center)),Ze.applyMatrix4(T.matrixWorld).applyMatrix4(Ie)),Array.isArray(vt)){let At=ht.groups;for(let Xt=0,te=At.length;Xt<te;Xt++){let wt=At[Xt],ee=vt[wt.materialIndex];ee&&ee.visible&&S.push(T,ht,ee,Z,Ze.z,wt,F)}}else vt.visible&&S.push(T,ht,vt,Z,Ze.z,null,F)}}}let dt=T.children;for(let St=0,ht=dt.length;St<ht;St++)Ec(dt[St],F,Z,H)}function Mf(T,F,Z,H){let{opaque:W,transmissive:dt,transparent:St}=T;w.setupLightsView(Z),Ve===!0&&$.setGlobalState(R.clippingPlanes,Z),H&&pt.viewport(nt.copy(H)),W.length>0&&Da(W,F,Z),dt.length>0&&Da(dt,F,Z),St.length>0&&Da(St,F,Z),pt.buffers.depth.setTest(!0),pt.buffers.depth.setMask(!0),pt.buffers.color.setMask(!0),pt.setPolygonOffset(!1)}function Sf(T,F,Z,H){if((Z.isScene===!0?Z.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[H.id]===void 0){let wt=Re.has("EXT_color_buffer_half_float")||Re.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[H.id]=new Fe(1,1,{generateMipmaps:!0,type:wt?Ge:dn,minFilter:wn,samples:Math.max(4,Ce.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Jt.workingColorSpace})}let dt=w.state.transmissionRenderTarget[H.id],St=H.viewport||nt;dt.setSize(St.z*R.transmissionResolutionScale,St.w*R.transmissionResolutionScale);let ht=R.getRenderTarget(),vt=R.getActiveCubeFace(),At=R.getActiveMipmapLevel();R.setRenderTarget(dt),R.getClearColor(j),xt=R.getClearAlpha(),xt<1&&R.setClearColor(16777215,.5),R.clear(),Fn&&D.render(Z);let Xt=R.toneMapping;R.toneMapping=li;let te=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),w.setupLightsView(H),Ve===!0&&$.setGlobalState(R.clippingPlanes,H),Da(T,Z,H),Ht.updateMultisampleRenderTarget(dt),Ht.updateRenderTargetMipmap(dt),Re.has("WEBGL_multisampled_render_to_texture")===!1){let wt=!1;for(let ee=0,ze=F.length;ee<ze;ee++){let be=F[ee],{object:ve,geometry:ln,material:Et,group:gn}=be;if(Et.side===un&&ve.layers.test(H.layers)){let he=Et.side;Et.side=on,Et.needsUpdate=!0,bf(ve,Z,H,ln,Et,gn),Et.side=he,Et.needsUpdate=!0,wt=!0}}wt===!0&&(Ht.updateMultisampleRenderTarget(dt),Ht.updateRenderTargetMipmap(dt))}R.setRenderTarget(ht,vt,At),R.setClearColor(j,xt),te!==void 0&&(H.viewport=te),R.toneMapping=Xt}function Da(T,F,Z){let H=F.isScene===!0?F.overrideMaterial:null;for(let W=0,dt=T.length;W<dt;W++){let St=T[W],{object:ht,geometry:vt,group:At}=St,Xt=St.material;Xt.allowOverride===!0&&H!==null&&(Xt=H),ht.layers.test(Z.layers)&&bf(ht,F,Z,vt,Xt,At)}}function bf(T,F,Z,H,W,dt){N!==null&&W.isNodeMaterial&&N.setObject(T,W),T.onBeforeRender(R,F,Z,H,W,dt),T.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),W.onBeforeRender(R,F,Z,H,T,dt),W.transparent===!0&&W.side===un&&W.forceSinglePass===!1?(W.side=on,W.needsUpdate=!0,R.renderBufferDirect(Z,F,H,W,T,dt),W.side=Zn,W.needsUpdate=!0,R.renderBufferDirect(Z,F,H,W,T,dt),W.side=un):R.renderBufferDirect(Z,F,H,W,T,dt),T.onAfterRender(R,F,Z,H,W,dt)}function wf(T){let F=0;for(let Z of T)Z.texture!==null&&F++;return F}function yr(T,F,Z){F.isScene!==!0&&(F=Nn);let H=Nt.get(T),W=w.state.lights,dt=w.state.shadowsArray,St=W.state.version,ht=et.getParameters(T,W.state,dt,F,Z,w.state.lightProbeGridArray),vt=et.getProgramCacheKey(ht),At=H.programs;H.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?F.environment:null,H.fog=F.fog;let Xt=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;H.envMap=P.get(T.envMap||H.environment,Xt),H.envMapRotation=H.environment!==null&&T.envMap===null?F.environmentRotation:T.envMapRotation,At===void 0&&(T.addEventListener("dispose",ue),At=new Map,H.programs=At,H.programVariants=new Map);let te=At.get(vt);if(te!==void 0){if(H.currentProgram===te&&H.lightsStateVersion===St)return Tf(T,ht),te}else ht.uniforms=et.getUniforms(T),N!==null&&T.isNodeMaterial&&N.build(T,Z,ht),T.onBeforeCompile(ht,R),te=et.acquireProgram(ht,vt),At.set(vt,te),H.uniforms=ht.uniforms;let wt=H.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(wt.clippingPlanes=$.uniform),Tf(T,ht),H.needsLights=y0(T),H.lightsStateVersion=St,H.needsLights&&(wt.ambientLightColor.value=W.state.ambient,wt.lightProbe.value=W.state.probe,wt.sunLights.value=W.state.sun,wt.sunLightShadows.value=W.state.sunShadow,wt.directionalLights.value=W.state.directional,wt.directionalLightShadows.value=W.state.directionalShadow,wt.spotLights.value=W.state.spot,wt.spotLightShadows.value=W.state.spotShadow,wt.rectAreaLights.value=W.state.rectArea,wt.ltc_1.value=W.state.rectAreaLTC1,wt.ltc_2.value=W.state.rectAreaLTC2,wt.pointLights.value=W.state.point,wt.pointLightShadows.value=W.state.pointShadow,wt.hemisphereLights.value=W.state.hemi,wt.sunShadowMatrix.value=W.state.sunShadowMatrix,wt.sunShadowCascade.value=W.state.sunShadowCascade,wt.directionalShadowMatrix.value=W.state.directionalShadowMatrix,wt.spotLightMatrix.value=W.state.spotLightMatrix,wt.spotLightMap.value=W.state.spotLightMap,wt.pointShadowMatrix.value=W.state.pointShadowMatrix),H.numLightProbeGrids=wf(w.state.lightProbeGridArray),H.currentProgram=te,H.uniformsList=null,te}function x0(T,F,Z,H,W){let dt=Nt.get(T),St=dt.currentProgram.id+","+H+","+W,ht=dt.programVariants.get(St);return ht===void 0?(ht=yr(T,F,Z),dt.programVariants.set(St,ht)):(dt.currentProgram=ht,dt.uniformsList=null,dt.outputColorSpace=H,dt.toneMapping=W),ht}function Ef(T){if(T.uniformsList===null){let F=T.currentProgram.getUniforms();T.uniformsList=sr.seqWithValue(F.seq,T.uniforms)}return T.uniformsList}function Tf(T,F){let Z=Nt.get(T);Z.outputColorSpace=F.outputColorSpace,Z.batching=F.batching,Z.batchingColor=F.batchingColor,Z.instancing=F.instancing,Z.instancingColor=F.instancingColor,Z.instancingMorph=F.instancingMorph,Z.skinning=F.skinning,Z.morphTargets=F.morphTargets,Z.morphNormals=F.morphNormals,Z.morphColors=F.morphColors,Z.morphTargetsCount=F.morphTargetsCount,Z.numClippingPlanes=F.numClippingPlanes,Z.numIntersection=F.numClipIntersection,Z.vertexAlphas=F.vertexAlphas,Z.vertexTangents=F.vertexTangents,Z.toneMapping=F.toneMapping}function _0(T,F,Z,H,W){F.isScene!==!0&&(F=Nn),Ht.resetTextureUnits();let dt=F.fog,St=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?F.environment:null,ht=Y===null?R.outputColorSpace:Y.isXRRenderTarget===!0?Y.texture.colorSpace:Jt.workingColorSpace,vt=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,At=P.get(H.envMap||St,vt),Xt=H.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,te=!!Z.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),wt=!!Z.morphAttributes.position,ee=!!Z.morphAttributes.normal,ze=!!Z.morphAttributes.color,be=li;H.toneMapped&&(Y===null||Y.isXRRenderTarget===!0)&&(be=R.toneMapping);let ve=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,ln=ve!==void 0?ve.length:0,Et=Nt.get(H),gn=w.state.lights;if(Ve===!0&&(bn===!0||T!==tt)){let Pe=T===tt&&H.id===X;$.setState(H,T,Pe)}let he=!1,ls=!1;H.version===Et.__version?Et.needsLights&&Et.lightsStateVersion!==gn.state.version||W.isBatchedMesh&&Et.batching===!1||!W.isBatchedMesh&&Et.batching===!0||W.isBatchedMesh&&Et.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&Et.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&Et.instancing===!1||!W.isInstancedMesh&&Et.instancing===!0||W.isSkinnedMesh&&Et.skinning===!1||!W.isSkinnedMesh&&Et.skinning===!0||W.isInstancedMesh&&Et.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&Et.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&Et.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&Et.instancingMorph===!1&&W.morphTexture!==null||Et.envMap!==At||H.fog===!0&&Et.fog!==dt||Et.numClippingPlanes!==void 0&&(Et.numClippingPlanes!==$.numPlanes||Et.numIntersection!==$.numIntersection)||Et.vertexAlphas!==Xt||Et.vertexTangents!==te||Et.morphTargets!==wt||Et.morphNormals!==ee||Et.morphColors!==ze||Et.morphTargetsCount!==ln||Et.numLightProbeGrids!==wf(w.state.lightProbeGridArray)?he=!0:(Et.outputColorSpace!==ht||Et.toneMapping!==be)&&(ls=!0):(he=!0,Et.__version=H.version);let cn=Et.currentProgram;(he===!0||ls===!0)&&(cn=ls===!0?x0(H,F,W,ht,be):yr(H,F,W),N&&H.isNodeMaterial&&N.onUpdateProgram(H,cn,Et));let Na=!1,Gi=!1,cs=!1,oe=cn.getUniforms(),an=Et.uniforms;if(pt.useProgram(cn.program)&&(Na=!0,Gi=!0,cs=!0),H.id!==X&&(X=H.id,Gi=!0),Na||tt!==T){pt.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),oe.setValue(z,"projectionMatrix",T.projectionMatrix),oe.setValue(z,"viewMatrix",T.matrixWorldInverse);let Je=oe.map.cameraPosition;Je!==void 0&&Je.setValue(z,ti.setFromMatrixPosition(T.matrixWorld)),Ce.logarithmicDepthBuffer&&oe.setValue(z,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&oe.setValue(z,"isOrthographic",T.isOrthographicCamera===!0),tt!==T&&(tt=T,Gi=!0,cs=!0)}if(Et.needsLights&&(gn.state.sunShadowMap.length>0&&oe.setValue(z,"sunShadowMap",gn.state.sunShadowMap,Ht),gn.state.directionalShadowMap.length>0&&oe.setValue(z,"directionalShadowMap",gn.state.directionalShadowMap,Ht),gn.state.spotShadowMap.length>0&&oe.setValue(z,"spotShadowMap",gn.state.spotShadowMap,Ht),gn.state.pointShadowMap.length>0&&oe.setValue(z,"pointShadowMap",gn.state.pointShadowMap,Ht)),W.isSkinnedMesh){oe.setOptional(z,W,"bindMatrix"),oe.setOptional(z,W,"bindMatrixInverse");let Pe=W.skeleton;Pe&&(Pe.boneTexture===null&&Pe.computeBoneTexture(),oe.setValue(z,"boneTexture",Pe.boneTexture,Ht))}W.isBatchedMesh&&(oe.setOptional(z,W,"batchingTexture"),oe.setValue(z,"batchingTexture",W._matricesTexture,Ht),oe.setOptional(z,W,"batchingIdTexture"),oe.setValue(z,"batchingIdTexture",W._indirectTexture,Ht),oe.setOptional(z,W,"batchingColorTexture"),W._colorsTexture!==null&&oe.setValue(z,"batchingColorTexture",W._colorsTexture,Ht));let Wn=Z.morphAttributes;if((Wn.position!==void 0||Wn.normal!==void 0||Wn.color!==void 0)&&Q.update(W,Z,cn),(Gi||Et.receiveShadow!==W.receiveShadow)&&(Et.receiveShadow=W.receiveShadow,oe.setValue(z,"receiveShadow",W.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&F.environment!==null&&(an.envMapIntensity.value=F.environmentIntensity),an.dfgLUT!==void 0&&(an.dfgLUT.value=X1()),Gi){if(oe.setValue(z,"toneMappingExposure",R.toneMappingExposure),Et.needsLights&&v0(an,cs),dt&&H.fog===!0&&at.refreshFogUniforms(an,dt),at.refreshMaterialUniforms(an,H,_t,Dt,w.state.transmissionRenderTarget[T.id]),Et.needsLights&&Et.numLightProbeGrids>0){let Pe=y,Je=0;for(let xi of w.state.lightProbeGridArray)xi.texture!==null&&(Pe.textures[Je]=xi.texture,Pe.min[Je]=xi.boundingBox.min,Pe.max[Je]=xi.boundingBox.max,Pe.resolution[Je]=xi.resolution,Je++);for(let xi in Pe)Pe[xi].length=Je;an.probesSH.value=Pe.textures,an.probesMin.value=Pe.min,an.probesMax.value=Pe.max,an.probesResolution.value=Pe.resolution}sr.upload(z,Ef(Et),an,Ht)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(sr.upload(z,Ef(Et),an,Ht),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&oe.setValue(z,"center",W.center),oe.setValue(z,"modelViewMatrix",W.modelViewMatrix),oe.setValue(z,"normalMatrix",W.normalMatrix),oe.setValue(z,"modelMatrix",W.matrixWorld),H.uniformsGroups!==void 0){let Pe=H.uniformsGroups;for(let Je=0,xi=Pe.length;Je<xi;Je++){let Rf=Pe[Je];Ct.update(Rf,cn),Ct.bind(Rf,cn)}}return cn}function v0(T,F){T.ambientLightColor.needsUpdate=F,T.lightProbe.needsUpdate=F,T.sunLights.needsUpdate=F,T.sunLightShadows.needsUpdate=F,T.directionalLights.needsUpdate=F,T.directionalLightShadows.needsUpdate=F,T.pointLights.needsUpdate=F,T.pointLightShadows.needsUpdate=F,T.spotLights.needsUpdate=F,T.spotLightShadows.needsUpdate=F,T.rectAreaLights.needsUpdate=F,T.hemisphereLights.needsUpdate=F}function y0(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return q},this.getActiveMipmapLevel=function(){return k},this.getRenderTarget=function(){return Y},this.setRenderTargetTextures=function(T,F,Z){let H=Nt.get(T);H.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),Nt.get(T.texture).__webglTexture=F,Nt.get(T.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:Z,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,F){let Z=Nt.get(T);Z.__webglFramebuffer=F,Z.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(T,F=0,Z=0){Y=T,q=F,k=Z;let H=null,W=!1,dt=!1;if(T){let ht=Nt.get(T);if(ht.__useDefaultFramebuffer!==void 0){pt.bindFramebuffer(z.FRAMEBUFFER,ht.__webglFramebuffer),nt.copy(T.viewport),yt.copy(T.scissor),Wt=T.scissorTest,pt.viewport(nt),pt.scissor(yt),pt.setScissorTest(Wt),X=-1;return}else if(ht.__webglFramebuffer===void 0)Ht.setupRenderTarget(T);else if(ht.__hasExternalTextures)Ht.rebindTextures(T,Nt.get(T.texture).__webglTexture,Nt.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let Xt=T.depthTexture;if(ht.__boundDepthTexture!==Xt){if(Xt!==null&&Nt.has(Xt)&&(T.width!==Xt.image.width||T.height!==Xt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ht.setupDepthRenderbuffer(T)}}let vt=T.texture;(vt.isData3DTexture||vt.isDataArrayTexture||vt.isCompressedArrayTexture)&&(dt=!0);let At=Nt.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(At[F])?H=At[F][Z]:H=At[F],W=!0):T.samples>0&&Ht.useMultisampledRTT(T)===!1?H=Nt.get(T).__webglMultisampledFramebuffer:Array.isArray(At)?H=At[Z]:H=At,nt.copy(T.viewport),yt.copy(T.scissor),Wt=T.scissorTest}else nt.copy(Ot).multiplyScalar(_t).floor(),yt.copy(fe).multiplyScalar(_t).floor(),Wt=_e;if(Z!==0&&(H=B),pt.bindFramebuffer(z.FRAMEBUFFER,H)&&pt.drawBuffers(T,H),pt.viewport(nt),pt.scissor(yt),pt.setScissorTest(Wt),W){let ht=Nt.get(T.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+F,ht.__webglTexture,Z)}else if(dt){let ht=F;for(let vt=0;vt<T.textures.length;vt++){let At=Nt.get(T.textures[vt]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+vt,At.__webglTexture,Z,ht)}}else if(T!==null&&Z!==0){let ht=Nt.get(T.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,ht.__webglTexture,Z)}X=-1};function Af(T){let F=Nt.get(T);return(F.__readFormat!==T.format||F.__readType!==T.type)&&(F.__readFormat=T.format,F.__readType=T.type,F.__formatReadable=Ce.textureFormatReadable(T.format),F.__typeReadable=Ce.textureTypeReadable(T.type)),F}this.readRenderTargetPixels=function(T,F,Z,H,W,dt,St,ht=0){if(!(T&&T.isWebGLRenderTarget)){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let vt=Nt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&St!==void 0&&(vt=vt[St],Array.isArray(vt)&&(vt=vt[0])),vt){pt.bindFramebuffer(z.FRAMEBUFFER,vt);try{let At=T.textures[ht],Xt=At.format,te=At.type;T.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+ht);let wt=Af(At);if(wt.__formatReadable===!1){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(wt.__typeReadable===!1){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=T.width-H&&Z>=0&&Z<=T.height-W&&z.readPixels(F,Z,H,W,rt.convert(Xt),rt.convert(te),dt)}finally{let At=Y!==null?Nt.get(Y).__webglFramebuffer:null;pt.bindFramebuffer(z.FRAMEBUFFER,At)}}},this.readRenderTargetPixelsAsync=async function(T,F,Z,H,W,dt,St,ht=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let vt=Nt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&St!==void 0&&(vt=vt[St],Array.isArray(vt)&&(vt=vt[0])),vt)if(F>=0&&F<=T.width-H&&Z>=0&&Z<=T.height-W){pt.bindFramebuffer(z.FRAMEBUFFER,vt);let At=T.textures[ht],Xt=At.format,te=At.type;T.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+ht);let wt=Af(At);if(wt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(wt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ee=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,ee),z.bufferData(z.PIXEL_PACK_BUFFER,dt.byteLength,z.STREAM_READ),z.readPixels(F,Z,H,W,rt.convert(Xt),rt.convert(te),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null);let ze=Y!==null?Nt.get(Y).__webglFramebuffer:null;pt.bindFramebuffer(z.FRAMEBUFFER,ze);let be=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await ku(z,be,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,ee),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,dt),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(ee),z.deleteSync(be),dt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,F=null,Z=0){let H=Math.pow(2,-Z),W=Math.floor(T.image.width*H),dt=Math.floor(T.image.height*H),St=F!==null?F.x:0,ht=F!==null?F.y:0;Ht.setTexture2D(T,0),z.copyTexSubImage2D(z.TEXTURE_2D,Z,0,0,St,ht,W,dt),pt.unbindTexture()},this.copyTextureToTexture=function(T,F,Z=null,H=null,W=0,dt=0){let St,ht,vt,At,Xt,te,wt,ee,ze,be=T.isCompressedTexture?T.mipmaps[dt]:T.image;if(Z!==null)St=Z.max.x-Z.min.x,ht=Z.max.y-Z.min.y,vt=Z.isBox3?Z.max.z-Z.min.z:1,At=Z.min.x,Xt=Z.min.y,te=Z.isBox3?Z.min.z:0;else{let oe=Math.pow(2,-W);St=Math.floor(be.width*oe),ht=Math.floor(be.height*oe),T.isDataArrayTexture?vt=be.depth:T.isData3DTexture?vt=Math.floor(be.depth*oe):vt=1,At=0,Xt=0,te=0}H!==null?(wt=H.x,ee=H.y,ze=H.z):(wt=0,ee=0,ze=0);let ve=rt.convert(F.format),ln=rt.convert(F.type),Et;F.isData3DTexture?(Ht.setTexture3D(F,0),Et=z.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Ht.setTexture2DArray(F,0),Et=z.TEXTURE_2D_ARRAY):(Ht.setTexture2D(F,0),Et=z.TEXTURE_2D),pt.activeTexture(z.TEXTURE0),pt.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,F.flipY),pt.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),pt.pixelStorei(z.UNPACK_ALIGNMENT,F.unpackAlignment);let gn=pt.getParameter(z.UNPACK_ROW_LENGTH),he=pt.getParameter(z.UNPACK_IMAGE_HEIGHT),ls=pt.getParameter(z.UNPACK_SKIP_PIXELS),cn=pt.getParameter(z.UNPACK_SKIP_ROWS),Na=pt.getParameter(z.UNPACK_SKIP_IMAGES);pt.pixelStorei(z.UNPACK_ROW_LENGTH,be.width),pt.pixelStorei(z.UNPACK_IMAGE_HEIGHT,be.height),pt.pixelStorei(z.UNPACK_SKIP_PIXELS,At),pt.pixelStorei(z.UNPACK_SKIP_ROWS,Xt),pt.pixelStorei(z.UNPACK_SKIP_IMAGES,te);let Gi=T.isDataArrayTexture||T.isData3DTexture,cs=F.isDataArrayTexture||F.isData3DTexture;if(T.isDepthTexture){let oe=Nt.get(T),an=Nt.get(F),Wn=Nt.get(oe.__renderTarget),Pe=Nt.get(an.__renderTarget);pt.bindFramebuffer(z.READ_FRAMEBUFFER,Wn.__webglFramebuffer),pt.bindFramebuffer(z.DRAW_FRAMEBUFFER,Pe.__webglFramebuffer);for(let Je=0;Je<vt;Je++)Gi&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Nt.get(T).__webglTexture,W,te+Je),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Nt.get(F).__webglTexture,dt,ze+Je)),z.blitFramebuffer(At,Xt,At+St,Xt+ht,wt,ee,wt+St,ee+ht,z.DEPTH_BUFFER_BIT,z.NEAREST);pt.bindFramebuffer(z.READ_FRAMEBUFFER,null),pt.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(W!==0||T.isRenderTargetTexture||Nt.has(T)){let oe=Nt.get(T),an=Nt.get(F);pt.bindFramebuffer(z.READ_FRAMEBUFFER,C),pt.bindFramebuffer(z.DRAW_FRAMEBUFFER,G);for(let Wn=0;Wn<vt;Wn++)Gi?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,oe.__webglTexture,W,te+Wn):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,oe.__webglTexture,W),cs?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,an.__webglTexture,dt,ze+Wn):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,an.__webglTexture,dt),W!==0?z.blitFramebuffer(At,Xt,At+St,Xt+ht,wt,ee,wt+St,ee+ht,z.COLOR_BUFFER_BIT,z.NEAREST):cs?z.copyTexSubImage3D(Et,dt,wt,ee,ze+Wn,At,Xt,St,ht):z.copyTexSubImage2D(Et,dt,wt,ee,At,Xt,St,ht);pt.bindFramebuffer(z.READ_FRAMEBUFFER,null),pt.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else cs?T.isDataTexture||T.isData3DTexture?z.texSubImage3D(Et,dt,wt,ee,ze,St,ht,vt,ve,ln,be.data):F.isCompressedArrayTexture?z.compressedTexSubImage3D(Et,dt,wt,ee,ze,St,ht,vt,ve,be.data):z.texSubImage3D(Et,dt,wt,ee,ze,St,ht,vt,ve,ln,be):T.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,dt,wt,ee,St,ht,ve,ln,be.data):T.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,dt,wt,ee,be.width,be.height,ve,be.data):z.texSubImage2D(z.TEXTURE_2D,dt,wt,ee,St,ht,ve,ln,be);pt.pixelStorei(z.UNPACK_ROW_LENGTH,gn),pt.pixelStorei(z.UNPACK_IMAGE_HEIGHT,he),pt.pixelStorei(z.UNPACK_SKIP_PIXELS,ls),pt.pixelStorei(z.UNPACK_SKIP_ROWS,cn),pt.pixelStorei(z.UNPACK_SKIP_IMAGES,Na),dt===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&z.generateMipmap(Et),pt.unbindTexture()},this.initRenderTarget=function(T){Nt.get(T).__webglFramebuffer===void 0&&Ht.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Ht.setTextureCube(T,0):T.isData3DTexture?Ht.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Ht.setTexture2DArray(T,0):Ht.setTexture2D(T,0),pt.unbindTexture()},this.resetState=function(){q=0,k=0,Y=null,pt.reset(),ot.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Jt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Jt._getUnpackColorSpace()}};function q1(s){let t=s>>>0;return function(){t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var Le=class s{constructor(t=1){this.f=q1(t|0)}next(){return this.f()}range(t,e){return t+(e-t)*this.f()}int(t,e){return t+Math.floor((e-t+1)*this.f())}chance(t){return this.f()<t}pick(t){return t[Math.floor(this.f()*t.length)]}sign(){return this.f()<.5?-1:1}weighted(t){let e=0;for(let[,i]of t)e+=i;let n=this.f()*e;for(let[i,r]of t)if(n-=r,n<=0)return i;return t[t.length-1][0]}fork(t){return new s(Ed(Math.floor(this.f()*1e9),t|0))}};function Ed(s,t=0,e=0){let n=Math.imul(s|0,668265261)^Math.imul(t|0,374761393)^Math.imul(e|0,2654435761);return n=Math.imul(n^n>>>15,2246822507),n=Math.imul(n^n>>>13,3266489909),(n^n>>>16)>>>0}function Tn(s,t=0,e=0){return Ed(s,t,e)/4294967296}function wd(s){return s*s*(3-2*s)}function Hh(s,t,e=0){let n=Math.floor(s),i=Math.floor(t),r=s-n,a=t-i,o=Tn(n,i,e),l=Tn(n+1,i,e),c=Tn(n,i+1,e),f=Tn(n+1,i+1,e),h=wd(r),u=wd(a);return o+(l-o)*h+(c-o)*u+(o-l-c+f)*h*u}var xe=(s,t,e)=>s<t?t:s>e?e:s,nn=(s,t,e)=>s+(t-s)*e,Ss=(s,t,e)=>{let n=xe((e-s)/(t-s),0,1);return n*n*(3-2*n)};var O=512,De=256,A={},lr=[],xa=[];function Mt(s,t,e){A[s]=xa.length,lr.push({name:s,...t}),xa.push({name:s,draw:e})}var Wh=class{constructor(){this.cA=or(O),this.a=this.cA.getContext("2d",{willReadFrequently:!0}),this.cG=or(O),this.g=this.cG.getContext("2d",{willReadFrequently:!0}),this.cE=or(O),this.e=this.cE.getContext("2d",{willReadFrequently:!0}),this.cH=or(O),this.h=this.cH.getContext("2d",{willReadFrequently:!0}),this.cEs=or(De),this.es=this.cEs.getContext("2d",{willReadFrequently:!0}),this.cHs=or(De),this.hs=this.cHs.getContext("2d",{willReadFrequently:!0})}reset(t){this.rng=new Le(t);for(let e of[this.a,this.g,this.e,this.h])e.setTransform(1,0,0,1,0,0),e.globalAlpha=1,e.globalCompositeOperation="source-over";this.a.fillStyle="#808080",this.a.fillRect(0,0,O,O),this.g.fillStyle="#000",this.g.fillRect(0,0,O,O),this.e.fillStyle="#000",this.e.fillRect(0,0,O,O),this.h.fillStyle="#fff",this.h.fillRect(0,0,O,O)}rect(t,e,n,i,r,a=null){this.a.fillStyle=r,this.a.fillRect(t,e,n,i),a!==null&&(this.g.fillStyle=Vh(a),this.g.fillRect(t,e,n,i))}gloss(t,e,n,i,r){this.g.fillStyle=Vh(r),this.g.fillRect(t,e,n,i)}light(t,e,n,i,r,a){this.e.fillStyle=r,this.e.fillRect(t,e,n,i),this.h.fillStyle=Vh(Math.max(1,Math.min(254,Math.round(a*255)))),this.h.fillRect(t,e,n,i)}noise(t=18,e=.5,n=2){let i=this.rng,r=this.a;for(let a=0;a<O*O/(n*n*3);a++){let o=Math.floor(i.next()*t*2-t);r.fillStyle=o>0?`rgba(255,255,255,${o/t*e*.25})`:`rgba(0,0,0,${-o/t*e*.3})`,r.fillRect(Math.floor(i.next()*O),Math.floor(i.next()*O),n,n)}}streaks(t=40,e=.08,n="0,0,0"){let i=this.rng,r=this.a;for(let a=0;a<t;a++){let o=i.next()*O,l=i.next()*O,c=2+i.next()*10,f=30+i.next()*160,h=r.createLinearGradient(0,l,0,l+f);h.addColorStop(0,`rgba(${n},${e})`),h.addColorStop(1,`rgba(${n},0)`),r.fillStyle=h,r.fillRect(o,l,c,f)}}toLayers(t,e,n,i=!1){let r=this.a.getImageData(0,0,O,O).data,a=this.g.getImageData(0,0,O,O).data,o=n*O*O*4;for(let h=0;h<O;h++){let u=h*O*4,d=o+(O-1-h)*O*4;for(let p=0;p<O*4;p+=4)t[d+p]=r[u+p],t[d+p+1]=r[u+p+1],t[d+p+2]=r[u+p+2],t[d+p+3]=a[u+p]}this.es.imageSmoothingEnabled=!0,this.es.clearRect(0,0,De,De),this.es.drawImage(this.cE,0,0,De,De),this.hs.imageSmoothingEnabled=!1,this.hs.drawImage(this.cH,0,0,De,De);let l=this.es.getImageData(0,0,De,De).data,c=this.hs.getImageData(0,0,De,De).data,f=n*De*De*4;for(let h=0;h<De;h++){let u=h*De*4,d=f+(De-1-h)*De*4;for(let p=0;p<De*4;p+=4){let x=1;if(i){let g=(h*2*O+(p>>2)*2)*4,m=(r[g]*.3+r[g+1]*.55+r[g+2]*.15)/255;x=.82*(.3+.7*Math.min(1,m/.75))}e[d+p]=l[u+p]*x,e[d+p+1]=l[u+p+1]*x,e[d+p+2]=l[u+p+2]*x,e[d+p+3]=c[u+p]}}}};function or(s){let t=document.createElement("canvas");return t.width=t.height=s,t}var Vh=s=>`rgb(${s|0},${s|0},${s|0})`,Y1=(s,t,e)=>`rgb(${s|0},${t|0},${e|0})`;function _n(s,t){let e=parseInt(s.slice(1),16),n=Math.min(255,(e>>16&255)*t),i=Math.min(255,(e>>8&255)*t),r=Math.min(255,(e&255)*t);return Y1(n,i,r)}var Nl=["#ffd9a0","#ffcf8a","#ffe2b8","#ffc77a","#fff0d0"],Td=["#e8f4ff","#f4fbff","#d8ecff","#fffaf0"],Z1=["#9fc4ff","#b8a8ff"];function Xh(s,t){return t==="office"?s.chance(.85)?s.pick(Td):s.pick(Nl):t==="home"?s.chance(.1)?s.pick(Z1):s.chance(.7)?s.pick(Nl):s.pick(Td):t==="shop"?s.pick(["#fff6e8","#ffffff","#ffe8c8"]):s.pick(Nl)}function cr(s,t,e,n,i,r={}){let a=s.rng,o=r.frame??"#b9bdc2",l=r.frameW??3;s.rect(t,e,n,i,o,120);let c=t+l,f=e+l,h=n-l*2,u=i-l*2,d=s.a.createLinearGradient(c,f,c+h*.3,f+u),p=r.glass??"#3e5466";d.addColorStop(0,_n(p,1.35)),d.addColorStop(.55,p),d.addColorStop(1,_n(p,.7)),s.a.fillStyle=d,s.a.fillRect(c,f,h,u),s.gloss(c,f,h,u,r.glassGloss??225);let x=r.kind??"home",g=r.curtains!==!1&&a.chance(r.curtainChance??.5);if(g){let v=a.pick(["#d8cdb8","#c9b9a0","#e8e0d0","#b8c4cc","#d9c2b0"]),y=h*a.range(.2,.5);s.a.globalAlpha=.55,s.rect(c,f,y,u,v),a.chance(.5)&&s.rect(c+h-y*.8,f,y*.8,u,v),s.a.globalAlpha=1}else if(r.blinds||a.chance(.2)){s.a.globalAlpha=.35;for(let v=f;v<f+u*a.range(.3,1);v+=3)s.rect(c,v,h,1.5,"#dfe3e6");s.a.globalAlpha=1}r.mullion!==!1&&h>18&&s.rect(t+n/2-1,e,2,i,o,120);let m=a.next(),_=Xh(a,x);s.light(c,f,h,u,_,m),g&&a.chance(.6)&&(s.e.globalAlpha=.45,s.e.fillStyle="#000",s.e.fillRect(c,f,h*.3,u),s.e.globalAlpha=1),r.mullion!==!1&&h>18&&(s.e.fillStyle="#000",s.e.fillRect(t+n/2-1,e,2,i))}function Fi(s,t){let e=s.rng,n=t.bays,i=t.floors,r=O/n,a=O/i;if(s.rect(0,0,O,O,t.bg,t.bgGloss??20),t.tiles){s.a.globalAlpha=.12;for(let o=0;o<O;o+=t.tiles)s.rect(0,o,O,1,"#000");for(let o=0;o<O;o+=t.tiles){let l=o/t.tiles%2?t.tiles:0;for(let c=l;c<O;c+=t.tiles*2)s.rect(c,o,1,t.tiles,"#000")}s.a.globalAlpha=1}s.noise(t.noise??14,.6,2);for(let o=0;o<i;o++){t.slab&&s.rect(0,o*a+a-t.slab,O,t.slab,t.slabCol??_n(t.bg,.85),30);for(let l=0;l<n;l++){let c=r*(t.winW??.6),f=a*(t.winH??.55),h=l*r+(r-c)/2+(t.winOffX??0)*r,u=o*a+(a-f)*(t.winY??.35);t.skip&&e.chance(t.skip)||(cr(s,h,u,c,f,t.win||{}),t.sill&&s.rect(h-2,u+f,c+4,4,_n(t.bg,1.1),30))}}s.streaks(t.streaks??50,t.streakA??.07)}function Fl(s,t){let e=s.rng,n=t.bays,i=t.floors,r=O/n,a=O/i;for(let o=0;o<i;o++)for(let l=0;l<n;l++){let c=l*r,f=o*a,h=s.a.createLinearGradient(c,f,c+r*.4,f+a),u=t.glass,d=e.range(.9,1.12);h.addColorStop(0,_n(u,1.3*d)),h.addColorStop(1,_n(u,.8*d)),s.a.fillStyle=h,s.a.fillRect(c,f,r,a),s.gloss(c,f,r,a,235);let p=e.next(),x=Xh(e,"office");s.light(c,f+a*.12,r,a*.7,x,p),s.e.globalAlpha=.5,s.e.fillStyle="#ffffff",s.e.fillRect(c,f+a*.12,r,3),s.e.globalAlpha=1,s.rect(c,f+a*.82,r,a*.18,t.spandrel,140),s.light(c,f+a*.82,r,a*.18,"#000",1)}for(let o=0;o<=n;o++)s.rect(o*r-2,0,4,O,t.mullion,160),s.e.fillStyle="#000",s.e.fillRect(o*r-2,0,4,O),t.subMullion&&(s.rect(o*r+r/2-1,0,2,O,t.mullion,160),s.e.fillRect(o*r+r/2-1,0,2,O))}function ns(s,t,e={}){let n=s.rng;s.rect(0,0,O,O,t,e.gloss??15);let i=e.speck??4e3;for(let r=0;r<i;r++){let a=n.range(e.lo??.75,e.hi??1.25);s.a.fillStyle=_n(t,a);let o=n.range(1,e.size??3);s.a.fillRect(n.next()*O,n.next()*O,o,o)}}Mt("WHITE",{tile:4},s=>{s.rect(0,0,O,O,"#ffffff",20)});Mt("WHITE_GLOSS",{tile:4},s=>{s.rect(0,0,O,O,"#ffffff",170)});Mt("PAINT",{tile:4},s=>{s.rect(0,0,O,O,"#f2f2f2",60),s.noise(10,.4,2),s.streaks(20,.05)});Mt("ASPHALT",{tile:8},s=>{let t=s.rng;ns(s,"#4a4b4f",{speck:9e3,lo:.7,hi:1.35,size:2.5,gloss:25});for(let e=0;e<5;e++)s.a.globalAlpha=t.range(.15,.35),s.rect(t.next()*O,t.next()*O,t.range(40,160),t.range(30,120),t.chance(.5)?"#3a3b3e":"#56575b");s.a.globalAlpha=.5,s.a.strokeStyle="#2a2b2d",s.a.lineWidth=1.2;for(let e=0;e<10;e++){s.a.beginPath();let n=t.next()*O,i=t.next()*O;s.a.moveTo(n,i);for(let r=0;r<8;r++)n+=t.range(-25,25),i+=t.range(-25,25),s.a.lineTo(n,i);s.a.stroke()}s.a.globalAlpha=1});Mt("ASPHALT_LIGHT",{tile:8},s=>{ns(s,"#606166",{speck:8e3,lo:.75,hi:1.3,size:2.5,gloss:20})});Mt("SIDEWALK",{tile:3},s=>{let t=s.rng,e=6,n=O/e;for(let i=0;i<e;i++)for(let r=0;r<e*2;r++){let a=t.pick(["#a8a6a0","#b2b0aa","#9e9c97","#aeaaa2"]);s.rect(r*n/2*1+i%2*n/4,i*n,n/2-3,n-3,a,35)}s.a.globalAlpha=.35;for(let i=0;i<e;i++)s.rect(0,i*n-3,O,3,"#6f6e6a");s.a.globalAlpha=1,s.noise(14,.6,2)});Mt("SIDEWALK_RED",{tile:2.4},s=>{let t=s.rng,e=8,n=O/e;for(let i=0;i<e;i++)for(let r=0;r<e/2;r++){let a=t.pick(["#9b6a5a","#8d5f52","#a77565","#94675b","#b08a78"]);s.rect(r*n*2+i%2*n,i*n,n*2-3,n-3,a,30)}s.noise(12,.6,2)});Mt("TACTILE",{tile:.6},s=>{s.rect(0,0,O,O,"#d9b228",60),s.a.fillStyle="#e8c33a";for(let t=0;t<4;t++)for(let e=0;e<4;e++)s.a.beginPath(),s.a.arc(64+e*128,64+t*128,34,0,Math.PI*2),s.a.fill();s.a.strokeStyle="#a8861c",s.a.lineWidth=6,s.a.strokeRect(0,0,O,O)});Mt("CONCRETE",{tile:4},s=>{ns(s,"#a3a19b",{speck:6e3,lo:.85,hi:1.12,size:3,gloss:20}),s.streaks(30,.05)});Mt("CONCRETE_DARK",{tile:4},s=>{ns(s,"#77756f",{speck:6e3,lo:.85,hi:1.12,size:3}),s.streaks(40,.08)});Mt("GRASS",{tile:4},s=>{let t=s.rng;s.rect(0,0,O,O,"#4f6b34",10);for(let e=0;e<14e3;e++)s.a.fillStyle=t.pick(["#5b7a3a","#46602e","#6a8a45","#3f5729","#738f4a"]),s.a.fillRect(t.next()*O,t.next()*O,1.5,t.range(2,6))});Mt("GRAVEL",{tile:3},s=>{let t=s.rng;s.rect(0,0,O,O,"#b9b4a8",15);for(let e=0;e<12e3;e++){s.a.fillStyle=t.pick(["#cfcabe","#a8a296","#bdb8ad","#9a958a","#e0dbcf"]);let n=t.range(1.5,4);s.a.fillRect(t.next()*O,t.next()*O,n,n*.8)}});Mt("DIRT",{tile:4},s=>{ns(s,"#7d6a52",{speck:8e3,lo:.8,hi:1.2,size:3})});Mt("STONE_PATH",{tile:3},s=>{let t=s.rng;s.rect(0,0,O,O,"#6c6a64",10);for(let e=0;e<4;e++)for(let n=0;n<3;n++)s.rect(n*171+e%2*85+4,e*128+4,163,120,t.pick(["#a29d93","#9a958b","#aca79c","#8f8a80"]),40);s.noise(16,.7,2)});Mt("PLAZA",{tile:4},s=>{let t=s.rng;for(let e=0;e<4;e++)for(let n=0;n<4;n++)s.rect(n*128,e*128,126,126,t.pick(["#c9c3b7","#beb8ac","#d2ccc0","#b8b2a6"]),70);s.noise(10,.5,2)});Mt("WOOD",{tile:2},s=>{let t=s.rng;for(let e=0;e<8;e++){let n=t.pick(["#7a5534","#6e4b2e","#85603c","#73502f"]);s.rect(0,e*64,O,62,n,30);for(let i=0;i<30;i++)s.a.globalAlpha=.2,s.rect(t.next()*O,e*64+t.next()*60,t.range(20,120),1,"#3d2a18");s.a.globalAlpha=1}});Mt("METAL",{tile:2},s=>{ns(s,"#8d9196",{speck:3e3,lo:.9,hi:1.1,size:2,gloss:150})});Mt("GRATING",{tile:1},s=>{s.rect(0,0,O,O,"#2a2b2d",60);for(let t=0;t<O;t+=16)s.rect(t,0,6,O,"#77797d",140);for(let t=0;t<O;t+=64)s.rect(0,t,O,6,"#77797d",140)});Mt("CORRUGATED",{tile:3},s=>{for(let t=0;t<O;t+=16){let e=s.a.createLinearGradient(t,0,t+16,0);e.addColorStop(0,"#8e959a"),e.addColorStop(.5,"#b6bdc2"),e.addColorStop(1,"#7c8388"),s.a.fillStyle=e,s.a.fillRect(t,0,16,O)}s.gloss(0,0,O,O,90),s.streaks(60,.12,"90,60,40")});Mt("BLOCKWALL",{tile:1.6},s=>{let t=s.rng;s.rect(0,0,O,O,"#8c8a84",10);let e=O/4,n=O/2;for(let i=0;i<4;i++)for(let r=-1;r<3;r++)s.rect(r*n+i%2*n/2+3,i*e+3,n-6,e-6,t.pick(["#a9a69f","#a19e97","#b0ada6"]),20);s.noise(16,.7,2),s.streaks(30,.1)});Mt("BRICK",{tile:2},s=>{let t=s.rng;s.rect(0,0,O,O,"#d8d0c4",10);let e=O/16,n=O/6;for(let i=0;i<16;i++)for(let r=-1;r<7;r++)s.rect(r*n+i%2*n/2+2,i*e+2,n-4,e-4,t.pick(["#8e4a36","#9b5440","#83432f","#a35e48"]),25);s.noise(12,.5,2)});Mt("ROOF_CONCRETE",{tile:6},s=>{ns(s,"#8f8e8a",{speck:7e3,lo:.85,hi:1.12,size:3});let t=s.rng;for(let e=0;e<8;e++)s.a.globalAlpha=.12,s.rect(t.next()*O,t.next()*O,t.range(60,200),t.range(60,200),"#4c4a46");s.a.globalAlpha=.3;for(let e=0;e<O;e+=128)s.rect(e,0,2,O,"#5b5a56"),s.rect(0,e,O,2,"#5b5a56");s.a.globalAlpha=1});function Ol(s,t){let e=s.rng;s.rect(0,0,O,O,_n(t,.6),80);let n=12,i=10,r=O/n,a=O/i;for(let o=0;o<n;o++){for(let l=0;l<i;l++){let c=s.a.createLinearGradient(l*a,0,l*a+a,0),f=e.range(.92,1.08);c.addColorStop(0,_n(t,.7*f)),c.addColorStop(.45,_n(t,1.15*f)),c.addColorStop(1,_n(t,.75*f)),s.a.fillStyle=c,s.a.fillRect(l*a,o*r,a,r-3)}s.rect(0,o*r+r-4,O,4,_n(t,.45))}s.gloss(0,0,O,O,110)}Mt("ROOF_TILE_GREY",{tile:3},s=>Ol(s,"#5c6066"));Mt("ROOF_TILE_BLUE",{tile:3},s=>Ol(s,"#3f5368"));Mt("ROOF_TILE_BROWN",{tile:3},s=>Ol(s,"#6e4e3e"));Mt("ROOF_TILE_GREEN",{tile:3},s=>Ol(s,"#4f7766"));Mt("ROOF_METAL",{tile:3},s=>{for(let t=0;t<O;t+=32)s.rect(t,0,28,O,"#7d8a8f",120),s.rect(t+28,0,4,O,"#5a6569",120);s.streaks(40,.08,"80,50,30")});Mt("RAIL_TRACK",{tile:4},s=>{ns(s,"#6d6a64",{speck:12e3,lo:.6,hi:1.4,size:4});for(let t=0;t<O;t+=64)s.rect(40,t,O-80,22,"#5a4b3c",10)});Mt("BARK",{tile:1},s=>{let t=s.rng;s.rect(0,0,O,O,"#4b3a2c",10);for(let e=0;e<300;e++)s.a.globalAlpha=.4,s.rect(t.next()*O,t.next()*O,t.range(2,6),t.range(30,120),t.pick(["#2f241b","#5e4a39"]));s.a.globalAlpha=1});Mt("FOLIAGE",{tile:2},s=>{let t=s.rng;s.rect(0,0,O,O,"#9a9a9a",30);for(let e=0;e<2600;e++){let n=t.range(.55,1.25);s.a.fillStyle=_n("#c8c8c8",n),s.a.beginPath(),s.a.ellipse(t.next()*O,t.next()*O,t.range(4,11),t.range(3,7),t.next()*3,0,Math.PI*2),s.a.fill()}});Mt("BLOSSOM",{tile:2},s=>{let t=s.rng;s.rect(0,0,O,O,"#e9b8c8",20);for(let e=0;e<4e3;e++)s.a.fillStyle=t.pick(["#f7d6e0","#f2c4d2","#fbe6ec","#e4a7ba","#ffffff","#d993a8"]),s.a.beginPath(),s.a.arc(t.next()*O,t.next()*O,t.range(2,6),0,Math.PI*2),s.a.fill()});Mt("WATER_DARK",{tile:4},s=>{s.rect(0,0,O,O,"#2b3b44",240)});Mt("SHOJI",{tile:1.8},s=>{s.rect(0,0,O,O,"#efe8d8",10),s.light(0,0,O,O,"#ffd9a0",.3);for(let t=0;t<=4;t++)s.rect(t*128-6,0,12,O,"#5a3d22"),s.e.fillStyle="#000",s.e.fillRect(t*128-6,0,12,O);for(let t=0;t<=6;t++)s.rect(0,t*85-4,O,8,"#5a3d22"),s.e.fillStyle="#000",s.e.fillRect(0,t*85-4,O,8)});Mt("F_GLASS_BLUE",{bays:4,floors:4},s=>Fl(s,{bays:4,floors:4,glass:"#46647e",spandrel:"#2c3a46",mullion:"#9aa6b0",subMullion:!0}));Mt("F_GLASS_TEAL",{bays:4,floors:4},s=>Fl(s,{bays:4,floors:4,glass:"#3f6d6c",spandrel:"#24403f",mullion:"#c9d0d3"}));Mt("F_GLASS_DARK",{bays:4,floors:4},s=>Fl(s,{bays:4,floors:4,glass:"#2f3540",spandrel:"#1b1f26",mullion:"#585f68",subMullion:!0}));Mt("F_GLASS_SILVER",{bays:4,floors:4},s=>Fl(s,{bays:4,floors:4,glass:"#7d8a96",spandrel:"#aab3bb",mullion:"#d7dde2"}));Mt("F_OFFICE_PUNCH",{bays:4,floors:4},s=>Fi(s,{bays:4,floors:4,bg:"#c9bfae",winW:.62,winH:.5,slab:6,win:{kind:"office",frame:"#8f959a",glass:"#43586a",blinds:!0},sill:!0}));Mt("F_OFFICE_RIBBON",{bays:2,floors:4},s=>{let t=s.rng;s.rect(0,0,O,O,"#e4e2dc",30),s.noise(10,.5,2);for(let e=0;e<4;e++){let n=e*128+34,i=70,r=s.a.createLinearGradient(0,n,0,n+i);r.addColorStop(0,"#5f7a90"),r.addColorStop(1,"#2e3e4c"),s.a.fillStyle=r,s.a.fillRect(0,n,O,i),s.gloss(0,n,O,i,230);for(let a=0;a<O;a+=64)s.light(a,n,64,i,Xh(t,"office"),t.next()),s.rect(a,n,3,i,"#c9ced2",150),s.e.fillStyle="#000",s.e.fillRect(a,n,3,i)}s.streaks(40,.06)});Mt("F_OFFICE_GRID",{bays:4,floors:4},s=>Fi(s,{bays:4,floors:4,bg:"#8e9296",winW:.78,winH:.66,winY:.4,slab:10,slabCol:"#a9adb1",win:{kind:"office",frame:"#5d6267",glass:"#3a4b59",blinds:!0,frameW:4}}));Mt("F_TILE_BROWN",{bays:4,floors:4},s=>Fi(s,{bays:4,floors:4,bg:"#8a6450",tiles:8,winW:.5,winH:.5,sill:!0,win:{kind:"home",frame:"#c2c4c6"},streaks:60,streakA:.1}));Mt("F_TILE_BEIGE",{bays:4,floors:4},s=>Fi(s,{bays:4,floors:4,bg:"#cdb99a",tiles:8,winW:.55,winH:.5,sill:!0,win:{kind:"office",frame:"#9ea3a8",blinds:!0}}));Mt("F_TILE_WHITE",{bays:4,floors:4},s=>Fi(s,{bays:4,floors:4,bg:"#e2ddd3",tiles:8,winW:.6,winH:.52,win:{kind:"office",frame:"#a6abb0"},streakA:.1}));Mt("F_TILE_GREY",{bays:4,floors:4},s=>Fi(s,{bays:4,floors:4,bg:"#9a9893",tiles:8,winW:.55,winH:.48,win:{kind:"home",frame:"#c4c6c8"},streakA:.12}));Mt("F_TILE_PINK",{bays:4,floors:4},s=>Fi(s,{bays:4,floors:4,bg:"#d4b1a6",tiles:8,winW:.5,winH:.5,sill:!0,win:{kind:"home"}}));Mt("F_PANEL_GREEN",{bays:4,floors:4},s=>Fi(s,{bays:4,floors:4,bg:"#8fa39a",winW:.66,winH:.55,slab:8,slabCol:"#e0e2dc",win:{kind:"office",frame:"#e0e2e4"}}));Mt("F_COMMERCIAL",{bays:2,floors:4},s=>{let t=s.rng;s.rect(0,0,O,O,t.pick(["#d9d4ca","#c8ccce","#e0d8c8"]),25),s.noise(12,.5,2);for(let e=0;e<4;e++){for(let n=0;n<2;n++){let i=n*256+18,r=e*128+26;if(cr(s,i,r,220,84,{kind:t.chance(.5)?"shop":"office",frame:"#9aa0a5",curtainChance:.2,blinds:t.chance(.4)}),t.chance(.6)){let l=t.pick(["#d6332e","#e8a33a","#2e6fd6","#1f9a5b","#ffffff","#f2e33a"]);s.rect(i+10,r+8,t.range(60,180),18,l,60),s.light(i+10,r+8,120,18,l,t.next()*.5)}}s.rect(0,e*128+120,O,8,"#a8a49c",30)}s.streaks(40,.08)});Mt("F_KARAOKE",{bays:3,floors:4},s=>{let t=s.rng;s.rect(0,0,O,O,"#3a3446",40);for(let e=0;e<4;e++)for(let n=0;n<3;n++){let i=n*170+20,r=e*128+24,a=130,o=80,l=t.pick(["#ff4fa3","#7a5cff","#2ad1ff","#ffcc33","#ff6040"]);s.rect(i,r,a,o,_n(l,.45),200),s.light(i,r,a,o,l,t.next()*.7),s.rect(i,r+o,a,4,"#888",100)}s.streaks(20,.05)});Mt("F_APT_BALCONY",{bays:2,floors:4},s=>{let t=s.rng;s.rect(0,0,O,O,t.pick(["#e6e1d6","#d9d5cc","#efe9de"]),20),s.noise(10,.4,2);for(let e=0;e<4;e++)for(let n=0;n<2;n++){let i=n*256+30,r=e*128+18;cr(s,i,r,196,100,{kind:"home",frame:"#b9bcbf",curtainChance:.85,glass:"#495a66"}),s.rect(n*256,e*128,6,128,"#c8c3b8",10)}});Mt("F_APT_CORRIDOR",{bays:2,floors:4},s=>{let t=s.rng,e=t.pick(["#d8d3c8","#cfd2d0","#e3ddd0"]);s.rect(0,0,O,O,e,15),s.noise(10,.4,2);for(let n=0;n<4;n++)for(let i=0;i<2;i++){let r=i*256,a=n*128,o=t.pick(["#7a5a40","#5d6d7a","#8a8f94","#6b4a3a","#a7a196"]);s.rect(r+30,a+22,62,106,o,60),s.rect(r+80,a+70,6,10,"#d8d8d8",160),s.rect(r+32,a+24,58,2,_n(o,1.3)),s.rect(r+120,a+40,90,46,"#9fb0ba",160),s.rect(r+120,a+40,90,46,"rgba(255,255,255,0.25)"),s.light(r+122,a+42,86,42,t.pick(Nl),t.next());for(let l=0;l<5;l++)s.rect(r+120,a+44+l*9,90,2,"#7d8a90");s.rect(r+225,a+50,22,30,"#b8b6ae",40),s.rect(r+50,a+10,20,8,"#fff6dd",100),s.light(r+50,a+10,20,8,"#fff2cc",.02)}});Mt("F_APT_PLAIN",{bays:3,floors:4},s=>Fi(s,{bays:3,floors:4,bg:"#dcd6ca",winW:.32,winH:.35,skip:.35,win:{kind:"home",frame:"#bbbec1",glass:"#7e909a"},streakA:.09}));Mt("F_HOUSE_WHITE",{bays:2,floors:2},s=>{let t=s.rng;s.rect(0,0,O,O,t.pick(["#ebe6dc","#e4e0d6","#f0ece2"]),20);for(let e=0;e<O;e+=16)s.rect(0,e,O,2,"rgba(0,0,0,0.06)");s.noise(8,.4,2);for(let e=0;e<2;e++)for(let n=0;n<2;n++){if(t.chance(.25))continue;let i=t.range(90,150),r=t.range(80,140);cr(s,n*256+(256-i)/2,e*256+60,i,r,{kind:"home",frame:"#c0c3c6",curtainChance:.8})}s.streaks(20,.05)});Mt("F_HOUSE_BEIGE",{bays:2,floors:2},s=>{let t=s.rng;s.rect(0,0,O,O,t.pick(["#cbb999","#d4c3a3","#bfae90"]),15),s.noise(16,.6,2);for(let e=0;e<2;e++)for(let n=0;n<2;n++){if(t.chance(.25))continue;let i=t.range(90,150),r=t.range(80,130);cr(s,n*256+(256-i)/2,e*256+60,i,r,{kind:"home",frame:"#8c7a62",curtainChance:.8})}s.streaks(30,.07)});Mt("F_HOUSE_DARK",{bays:2,floors:2},s=>{let t=s.rng;s.rect(0,0,O,O,"#5c5f63",15);for(let e=0;e<O;e+=12)s.rect(e,0,2,O,"rgba(0,0,0,0.25)");for(let e=0;e<2;e++)for(let n=0;n<2;n++)t.chance(.3)||cr(s,n*256+60,e*256+70,130,110,{kind:"home",frame:"#2c2e30",curtainChance:.8})});Mt("F_WOOD_MACHIYA",{bays:2,floors:2},s=>{let t=s.rng;s.rect(0,0,O,O,"#4a3424",15);for(let e=0;e<O;e+=10)s.rect(e,0,2,O,"rgba(0,0,0,0.25)");for(let e=0;e<2;e++)for(let n=0;n<2;n++){let i=n*256+34,r=e*256+50,a=188,o=150;s.rect(i,r,a,o,"#efe2c4",10),s.light(i,r,a,o,"#ffc884",t.next()*.8);for(let l=0;l<a;l+=14)s.rect(i+l,r,6,o,"#3a2818"),s.e.fillStyle="#000",s.e.fillRect(i+l,r,6,o)}});Mt("F_BLANK",{bays:1,floors:1,tile:6},s=>{let t=s.rng;s.rect(0,0,O,O,t.pick(["#bdb8ae","#c9c4ba","#a9a59c"]),15),s.noise(14,.6,3),s.a.globalAlpha=.2;for(let e=0;e<O;e+=128)s.rect(0,e,O,2,"#5a5852");for(let e=0;e<O;e+=170)s.rect(e,0,2,O,"#5a5852");s.a.globalAlpha=1,s.streaks(70,.12)});Mt("F_BLANK_DARK",{bays:1,floors:1,tile:6},s=>{s.rect(0,0,O,O,"#6d6a66",15),s.noise(14,.6,3),s.streaks(60,.12)});Mt("G_SHOP",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,O,O,"#2a2a2c",40);for(let e=0;e<2;e++){let n=e*256+10,i=70,r=236,a=400;s.rect(n,i,r,a,"#d9d4c8",200);for(let o=0;o<4;o++){s.rect(n+10,i+60+o*80,r-20,8,"#8a8a8a");for(let l=0;l<14;l++)s.rect(n+14+l*15,i+34+o*80,11,26,t.pick(["#d84a3a","#3a7ad8","#f0c83a","#5ab84a","#ffffff","#e87ab8","#333"]))}s.light(n,i,r,a,"#fff4e4",0),s.e.globalAlpha=.4,s.e.fillStyle="#000";for(let o=0;o<4;o++)s.e.fillRect(n+14,i+34+o*80,r-28,26);s.e.globalAlpha=1,s.rect(n,i,r,6,"#888",150),s.rect(n+r/2-2,i,4,a,"#777",150)}s.rect(0,0,O,64,"#3c3c40",40)});Mt("G_RESTAURANT",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,O,O,"#3b2a1e",30);for(let e=0;e<2;e++){let n=e*256+16,i=90,r=224,a=380;s.rect(n,i,r,a,"#c08850",180);for(let o=0;o<3;o++)s.rect(n+20+o*70,i+250,50,12,"#5a3a22");for(let o=0;o<4;o++)s.a.fillStyle="rgba(40,25,15,0.6)",s.a.beginPath(),s.a.arc(n+30+o*55,i+210,14,0,7),s.a.fill(),s.a.fillRect(n+18+o*55,i+222,24,40);s.light(n,i,r,a,"#ffb866",0),s.rect(n,i,r,8,"#2a1a10");for(let o=0;o<r;o+=32)s.rect(n+o,i,4,a,"#2a1a10")}s.rect(0,0,O,70,"#6a1c1c",40)});Mt("G_SHUTTER",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,O,O,"#5d5f62",40);for(let e=0;e<2;e++){let n=e*256+12,i=232;for(let r=60;r<O;r+=10)s.rect(n,r,i,8,t.chance(.02)?"#7d7f82":"#a3a6a9",120),s.rect(n,r+8,i,2,"#6c6e70",50);s.streaks(8,.08)}});Mt("G_KONBINI",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,O,O,"#e8e8e8",60);for(let e=0;e<2;e++){let n=e*256+6,i=40,r=244,a=430;s.rect(n,i,r,a,"#f4f6f8",210);for(let o=0;o<5;o++){for(let l=0;l<18;l++)s.rect(n+8+l*13,i+120+o*56,10,22,t.pick(["#ff5a4a","#3a8ae8","#ffd84a","#6ac85a","#ffffff","#ff9ad0","#8a5a3a"]));s.rect(n+6,i+144+o*56,r-12,6,"#b0b4b8")}s.light(n,i,r,a,"#ffffff",0),s.rect(n+r/2-2,i,4,a,"#c8ccd0",150)}});Mt("G_LOBBY",{bays:2,floors:1},s=>{s.rect(0,0,O,O,"#2f3338",80);for(let t=0;t<4;t++){let e=t*128+6,n=30,i=116,r=470;s.rect(e,n,i,r,"#6a7a86",230),s.light(e,n+200,i,r-200,"#ffe8c4",0),s.light(e,n,i,200,"#7a6a52",0)}});Mt("G_WOODSHOP",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,O,O,"#4a3220",20);for(let e=0;e<2;e++){let n=e*256+20,i=110,r=216,a=400;s.rect(n,i,r,a,"#f1e3c2",30),s.light(n,i,r,a,"#ffbe70",t.next()*.3);for(let l=0;l<=r;l+=54)s.rect(n+l-4,i,8,a,"#3a2616"),s.e.fillStyle="#000",s.e.fillRect(n+l-4,i,8,a);let o=t.pick(["#1f2f5a","#7a1f1f","#2c2c2c","#5a3a1a"]);s.rect(n,i,r,120,o,10),s.e.fillStyle="#000",s.e.fillRect(n,i,r,120);for(let l=1;l<4;l++)s.rect(n+r*l/4-2,i+30,4,90,"#000")}});Mt("G_GARAGE",{bays:1,floors:1},s=>{s.rect(0,0,O,O,"#3a3a3c",20);for(let t=40;t<O;t+=24)s.rect(20,t,O-40,20,"#9da0a3",100)});Mt("G_APT_ENTRANCE",{bays:2,floors:1},s=>{s.rect(0,0,O,O,"#cfc8bb",20),s.rect(150,90,212,420,"#55626c",220),s.light(150,90,212,420,"#ffeccc",0),s.rect(254,90,4,420,"#999",150);for(let t=0;t<6;t++)s.rect(30+t%2*50,160+Math.floor(t/2)*50,44,40,"#a8aaa8",80)});async function Ad(s,t){let e=xa.length,n=new Uint8Array(O*O*4*e),i=new Uint8Array(De*De*4*e),r=new Wh;for(let c=0;c<e;c++)r.reset(1e3+c*77),xa[c].draw(r),r.toLayers(n,i,c,xa[c].name.startsWith("G_")),t&&t((c+1)/e),c%4===3&&await new Promise(f=>setTimeout(f,0));let a=Math.min(8,s.capabilities.getMaxAnisotropy()),o=new Zi(n,O,O,e);o.colorSpace=ke,o.wrapS=o.wrapT=ps,o.generateMipmaps=!0,o.minFilter=wn,o.magFilter=Oe,o.anisotropy=a,o.needsUpdate=!0;let l=new Zi(i,De,De,e);return l.colorSpace=ke,l.wrapS=l.wrapT=ps,l.generateMipmaps=!0,l.minFilter=wn,l.magFilter=Oe,l.needsUpdate=!0,{albedo:o,emissive:l,count:e}}var ne={x0:-1200,x1:1e3,z0:-1200,z1:1200,coastX:1e3,chunk:80},fi={towers:{block:[90,150],lot:[34,60],street:"street",sidewalk:5,lamps:"modern",trees:.6,signs:.2,neon:.1},office:{block:[60,110],lot:[22,40],street:"street",sidewalk:4,lamps:"modern",trees:.5,signs:.35,neon:.2},neon:{block:[40,80],lot:[8,18],street:"street",sidewalk:3,lamps:"shop",trees:.15,signs:1,neon:1},entertainment:{block:[36,70],lot:[8,16],street:"lane",sidewalk:0,lamps:"shop",trees:.05,signs:1,neon:1},upscale:{block:[55,85],lot:[14,30],street:"street",sidewalk:5,lamps:"classic",trees:.8,signs:.5,neon:.5},mixed:{block:[45,85],lot:[9,20],street:"street",sidewalk:2.5,lamps:"modern",trees:.3,signs:.55,neon:.45},residential:{block:[38,75],lot:[8,16],street:"lane",sidewalk:0,lamps:"pole",trees:.35,signs:.12,neon:.08},oldtown:{block:[32,60],lot:[6,12],street:"lane",sidewalk:0,lamps:"lantern",trees:.3,signs:.6,neon:.25},harbor:{block:[80,140],lot:[30,60],street:"street",sidewalk:3,lamps:"modern",trees:.2,signs:.1,neon:.05},park:{block:[400,400],lot:[400,400],street:"lane",sidewalk:0,lamps:"classic",trees:1,signs:0,neon:0}},Ul=[{id:"nishishinjuku",name:"Nishi-Shinjuku",jp:"\u897F\u65B0\u5BBF",type:"towers",x:-820,z:-470},{id:"shinjuku",name:"Shinjuku",jp:"\u65B0\u5BBF",type:"neon",x:-440,z:-430},{id:"kabukicho",name:"Kabukich\u014D",jp:"\u6B4C\u821E\u4F0E\u753A",type:"entertainment",x:-430,z:-730},{id:"ikebukuro",name:"Ikebukuro",jp:"\u6C60\u888B",type:"neon",x:-330,z:-1070},{id:"koenji",name:"K\u014Denji",jp:"\u9AD8\u5186\u5BFA",type:"residential",x:-1010,z:-930},{id:"nakano",name:"Nakano",jp:"\u4E2D\u91CE",type:"mixed",x:-1e3,z:-620},{id:"yoyogi",name:"Yoyogi Park",jp:"\u4EE3\u3005\u6728\u516C\u5712",type:"park",x:-1040,z:-60},{id:"harajuku",name:"Harajuku",jp:"\u539F\u5BBF",type:"mixed",x:-760,z:-150},{id:"shibuya",name:"Shibuya",jp:"\u6E0B\u8C37",type:"neon",x:-470,z:230},{id:"nakameguro",name:"Naka-Meguro",jp:"\u4E2D\u76EE\u9ED2",type:"residential",x:-640,z:760},{id:"setagaya",name:"Setagaya",jp:"\u4E16\u7530\u8C37",type:"residential",x:-1010,z:520},{id:"ebisu",name:"Ebisu",jp:"\u6075\u6BD4\u5BFF",type:"mixed",x:-260,z:640},{id:"meguro",name:"Meguro",jp:"\u76EE\u9ED2",type:"residential",x:-340,z:1040},{id:"roppongi",name:"Roppongi",jp:"\u516D\u672C\u6728",type:"office",x:60,z:290},{id:"akasaka",name:"Akasaka",jp:"\u8D64\u5742",type:"mixed",x:30,z:-180},{id:"kagurazaka",name:"Kagurazaka",jp:"\u795E\u697D\u5742",type:"oldtown",x:-90,z:-620},{id:"yanaka",name:"Yanaka",jp:"\u8C37\u4E2D",type:"residential",x:110,z:-980},{id:"akihabara",name:"Akihabara",jp:"\u79CB\u8449\u539F",type:"neon",x:420,z:-660},{id:"asakusa",name:"Asakusa",jp:"\u6D45\u8349",type:"oldtown",x:770,z:-930},{id:"marunouchi",name:"Marunouchi",jp:"\u4E38\u306E\u5185",type:"towers",x:430,z:-270},{id:"ginza",name:"Ginza",jp:"\u9280\u5EA7",type:"upscale",x:420,z:110},{id:"tsukiji",name:"Tsukiji",jp:"\u7BC9\u5730",type:"oldtown",x:780,z:230},{id:"shiba",name:"Shiba Park",jp:"\u829D\u516C\u5712",type:"park",x:400,z:645},{id:"shinagawa",name:"Shinagawa",jp:"\u54C1\u5DDD",type:"office",x:120,z:1020},{id:"harbor",name:"Tokyo Harbor",jp:"\u6771\u4EAC\u6E2F",type:"harbor",x:840,z:720},{id:"ningyocho",name:"Ningy\u014Dch\u014D",jp:"\u4EBA\u5F62\u753A",type:"residential",x:780,z:-420},{id:"hongo",name:"Hong\u014D",jp:"\u672C\u90F7",type:"residential",x:160,z:-720},{id:"azabu",name:"Azabu",jp:"\u9EBB\u5E03",type:"residential",x:-40,z:660},{id:"gotanda",name:"Gotanda",jp:"\u4E94\u53CD\u7530",type:"mixed",x:-620,z:1070},{id:"shimokita",name:"Shimokitazawa",jp:"\u4E0B\u5317\u6CA2",type:"mixed",x:-1e3,z:230}],_a=[{id:"shinjuku",name:"Shinjuku",jp:"\u65B0\u5BBF",side:"w",at:-470},{id:"shibuya",name:"Shibuya",jp:"\u6E0B\u8C37",side:"w",at:115},{id:"ikebukuro",name:"Ikebukuro",jp:"\u6C60\u888B",side:"n",at:-340},{id:"akihabara",name:"Akihabara",jp:"\u79CB\u8449\u539F",side:"e",at:-650},{id:"tokyo",name:"Tokyo",jp:"\u6771\u4EAC",side:"e",at:-160},{id:"hamamatsucho",name:"Hamamatsuch\u014D",jp:"\u6D5C\u677E\u753A",side:"s",at:330},{id:"gotanda",name:"Ebisu",jp:"\u6075\u6BD4\u5BFF",side:"s",at:-300}],qh=["\u30AB\u30E9\u30AA\u30B1","\u5C45\u9152\u5C4B","\u30E9\u30FC\u30E1\u30F3","\u713C\u8089","\u5BFF\u53F8","\u85AC\u5C40","\u30C9\u30E9\u30C3\u30B0","\u6B6F\u79D1","\u7F8E\u5BB9\u5BA4","\u55AB\u8336","\u4E2D\u83EF\u6599\u7406","\u725B\u4E3C","\u3046\u3069\u3093","\u305D\u3070","\u713C\u9CE5","\u30DB\u30C6\u30EB","\u6F2B\u753B\u55AB\u8336","\u30B2\u30FC\u30E0","\u53E4\u7740","\u66F8\u5E97","\u9903\u5B50","\u5929\u3077\u3089","\u30AB\u30D5\u30A7","\u30D0\u30FC","\u30B9\u30CA\u30C3\u30AF","\u30DB\u30EB\u30E2\u30F3","\u97D3\u56FD\u6599\u7406","\u30CD\u30C3\u30C8\u30AB\u30D5\u30A7","\u92AD\u6E6F","\u5B9A\u98DF","\u4E32\u30AB\u30C4","\u304A\u597D\u307F\u713C","\u3082\u3093\u3058\u3083","\u305F\u3053\u713C","\u30AF\u30EA\u30CB\u30C3\u30AF","\u6574\u9AA8\u9662","\u82F1\u4F1A\u8A71","\u4E0D\u52D5\u7523","\u91D1\u5238","\u643A\u5E2F","\u514D\u7A0E","\u9152","\u9EBB\u96C0","\u30D3\u30EA\u30E4\u30FC\u30C9","\u5360\u3044","\u3084\u304D\u3068\u308A","\u304A\u3067\u3093","\u56DE\u8EE2\u5BFF\u53F8","\u7ACB\u3061\u98F2\u307F","\u30E9\u30A6\u30F3\u30B8","\u30C0\u30FC\u30C4","\u30AB\u30D7\u30BB\u30EB","\u5927\u8846\u9152\u5834","\u7D14\u55AB\u8336","\u6D0B\u98DF","\u3068\u3093\u304B\u3064","\u3057\u3083\u3076\u3057\u3083\u3076","\u9244\u677F\u713C","\u30AF\u30EC\u30FC\u30D7","\u96FB\u5668","\u30AB\u30E1\u30E9","\u6642\u8A08","\u773C\u93E1","\u30D1\u30F3","\u5F01\u5F53","\u713C\u8089\u30AE\u30E3\u30F3\u30B0","\u5927\u58F2\u51FA\u3057","\u5929\u4E3C","\u6D77\u9BAE"],Rd=["\u30AB\u30E9\u30AA\u30B1","\u5C45\u9152\u5C4B","\u30DB\u30C6\u30EB","\u30B2\u30FC\u30E0","\u30D1\u30C1\u30F3\u30B3","\u30B9\u30CA\u30C3\u30AF","\u30D0\u30FC","\u30E9\u30A6\u30F3\u30B8","\u713C\u8089","\u9EBB\u96C0","\u30C0\u30FC\u30C4","\u30AB\u30D7\u30BB\u30EB","\u6F2B\u753B","24\u6642\u9593","\u30E9\u30FC\u30E1\u30F3","\u6B4C\u5E83\u5834","\u5927\u8846\u9152\u5834","\u30AF\u30E9\u30D6"],Yh=["HOTEL","KARAOKE","BAR","GAME","SALE","OPEN","24H","TAX FREE","CAFE","RAMEN","CLUB","LIVE","DARTS","SUSHI","BEER","IZAKAYA","PARKING","DRUG","NEW","LOUNGE"],Cd=["\u5C45\u9152\u5C4B","\u30AB\u30E9\u30AA\u30B1","\u713C\u8089","\u30D0\u30FC","\u30B9\u30CA\u30C3\u30AF","\u6B6F\u79D1","\u6574\u4F53","\u30CD\u30A4\u30EB","\u7F8E\u5BB9\u5BA4","\u82F1\u4F1A\u8A71","\u5B66\u7FD2\u587E","\u9EBB\u96C0","\u30AB\u30D5\u30A7","\u4E2D\u83EF","\u5BFF\u53F8","\u5360\u3044","\u30A8\u30B9\u30C6","\u30DE\u30C3\u30B5\u30FC\u30B8","\u30AF\u30EA\u30CB\u30C3\u30AF","\u30C0\u30FC\u30C4"],Zh=["\u65B0\u767A\u58F2","\u590F\u30D5\u30A7\u30B9","\u51AC\u306E\u65C5","\u5927\u7279\u4FA1","\u65B0\u4F5C\u6620\u753B","\u8FD1\u65E5\u516C\u958B","\u6771\u4EAC\u30E9\u30A4\u30D6","\u30DD\u30A4\u30F3\u30C810\u500D","\u672A\u6765\u3078","\u65B0\u611F\u899A","\u3046\u307E\u3044\uFF01","\u6E0B\u8C37\u9650\u5B9A","\u3064\u3044\u306B\u767B\u5834","\u8A71\u984C\u6CB8\u9A30","NEW SINGLE","LIVE TOUR","SUPER SALE","GAME ON","SUMMER","NEXT"],Kh=["KAZE","HIKARI","NOVA","SORA","MIRAI","RYU","Bloom","AQUA","ORBIT","TOKIO","YUME","KIRA","Lumen","NEKO","ZEPHYR"],Jh=["\u9152","\u713C\u9CE5","\u304A\u3067\u3093","\u30E9\u30FC\u30E1\u30F3","\u796D","\u5C45\u9152\u5C4B","\u3084\u304D\u3068\u308A","\u4E32","\u98F2","\u5BFF\u53F8","\u5929","\u9152\u5834","\u8D64\u3061\u3087\u3046\u3061\u3093","\u3046\u307E\u3044"],$h=["\u8001\u8217","\u7518\u5473\u51E6","\u854E\u9EA6","\u4EBA\u5F62\u713C","\u714E\u9905","\u5449\u670D","\u548C\u83D3\u5B50","\u5929\u9EA9\u7F85","\u9C3B","\u8C46\u8150","\u8336\u5C4B","\u96F7\u304A\u3053\u3057","\u63D0\u706F","\u5203\u7269","\u6247\u5B50"],zl=[{name:"SUN MART",jp:"\u30B5\u30F3\u30DE\u30FC\u30C8",stripes:["#e8412c","#f7b52c","#e8412c"],bg:"#ffffff",text:"#e8412c"},{name:"LUCKY 24",jp:"\u30E9\u30C3\u30AD\u30FC",stripes:["#3156c8","#ffffff","#3156c8"],bg:"#3156c8",text:"#ffffff"},{name:"MIDORI",jp:"\u307F\u3069\u308A\u30DE\u30FC\u30C8",stripes:["#16a05a","#7fd0f0","#16a05a"],bg:"#ffffff",text:"#16a05a"}],Id=["\u5927\u548C\u5546\u4E8B","\u6771\u90FD\u96FB\u5DE5","\u65E5\u672C\u672A\u6765","\u662D\u548C\u751F\u547D","\u5149\u30DB\u30FC\u30EB\u30C7\u30A3\u30F3\u30B0\u30B9","\u65B0\u6771\u4EAC\u9280\u884C","SORA HD","\u5BCC\u58EB\u6280\u7814","\u6771\u90A6\u91CD\u5DE5","NOVA","\u5E1D\u90FD\u5EFA\u8A2D","\u685C\u4FE1\u8A17"];var va=4096,ya=4096,He='"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans CJK JP", "Noto Sans JP", "Meiryo", sans-serif',hr='"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", "Noto Serif JP", serif',vn='"Avenir Next Condensed", "Helvetica Neue", "Arial Narrow", Arial, sans-serif',Bl=["#ff3b6b","#ff8a1f","#ffd21f","#3bff9a","#29d8ff","#4f7bff","#c44fff","#ff4fd8","#ffffff","#ff2a2a"],kl=["#ffffff","#fff6d0","#ffe14a","#d8262e","#1d4fbf","#0f8f4f","#1a1a1a","#f27a1a","#7a2ad8","#e8457a"],Bt={},$n={},jh=class{constructor(t,e){this.w=t,this.h=e,this.x=0,this.y=0,this.row=0}alloc(t,e){if(this.x+t>this.w&&(this.x=0,this.y+=this.row+2,this.row=0),this.y+e>this.h)return null;let n={x:this.x,y:this.y,w:t,h:e};return this.x+=t+2,this.row=Math.max(this.row,e),n}};function ye(s,t,e){let n={u0:(t.x+.5)/va,v0:1-(t.y+t.h-.5)/ya,u1:(t.x+t.w-.5)/va,v1:1-(t.y+.5)/ya,aspect:t.w/t.h,kind:s};return(Bt[s]=Bt[s]||[]).push(n),e&&($n[e]=n),n}function Oi(s,t,e,n,i,r,a){let o=[...t],l=Math.min(i*1.08,r/o.length),c=Math.min(i,l/1.02);s.font=`bold ${c}px ${a}`,s.textAlign="center",s.textBaseline="middle";let f=l*o.length,h=n+(r-f)/2+l/2;for(let u of o)u==="\u30FC"||u==="\u301C"?(s.save(),s.translate(e,h),s.rotate(Math.PI/2),s.fillText(u,0,0),s.restore()):s.fillText(u,e,h),h+=l}function Me(s,t,e,n,i,r,a,o="bold"){s.font=`${o} ${i}px ${a}`,s.textAlign="center",s.textBaseline="middle";let l=s.measureText(t).width;l>r?(s.save(),s.translate(e,n),s.scale(r/l,1),s.fillText(t,0,0),s.restore()):s.fillText(t,e,n)}function K1(s,t,e,n,i,r){s.beginPath(),s.moveTo(t+r,e),s.arcTo(t+n,e,t+n,e+i,r),s.arcTo(t+n,e+i,t,e+i,r),s.arcTo(t,e+i,t,e,r),s.arcTo(t,e,t+n,e,r),s.closePath()}async function Pd(s,t){let e=document.createElement("canvas");e.width=va,e.height=ya;let n=e.getContext("2d");n.fillStyle="#000",n.fillRect(0,0,va,ya);let i=new jh(va,ya),r=new Le(4242),a=.7,o=(h,u,d=a)=>{let p=i.alloc(Math.ceil(h*d),Math.ceil(u*d));if(!p)throw new Error("sign atlas full");return n.save(),n.translate(p.x,p.y),n.scale(d,d),p},l=async h=>{t&&t(h),await new Promise(u=>setTimeout(u,0))};for(let h=0;h<72;h++){let p=o(96,448),x=h%3,g=h%2?r.pick(Rd):r.pick(qh);if(x===0){n.fillStyle="#0b0b10",n.fillRect(0,0,96,448);let m=r.pick(Bl);n.strokeStyle=m,n.lineWidth=5,n.shadowColor=m,n.shadowBlur=14,K1(n,8,8,80,432,10),n.stroke(),n.fillStyle=r.pick(Bl),n.shadowColor=n.fillStyle,Oi(n,g,96/2,20,70,408,He)}else if(x===1){let m=r.pick(kl);n.fillStyle=m,n.fillRect(0,0,96,448),n.fillStyle=m==="#ffffff"||m==="#fff6d0"||m==="#ffe14a"?r.pick(["#d8262e","#1d4fbf","#111","#0f8f4f"]):"#ffffff",Oi(n,g,96/2,14,74,420,He),n.strokeStyle="rgba(0,0,0,0.35)",n.lineWidth=6,n.strokeRect(3,3,90,442)}else{let m=r.pick(Bl),_=r.pick(kl),v=n.createLinearGradient(0,0,0,448);v.addColorStop(0,m),v.addColorStop(1,_),n.fillStyle=v,n.fillRect(0,0,96,448),n.fillStyle="#fff",n.strokeStyle="#000",n.lineWidth=3,Oi(n,g,96/2,10,70,378,He),n.fillStyle="#111",n.fillRect(0,392,96,56),n.fillStyle="#fff",Me(n,r.pick(Yh),96/2,420,26,86,vn)}n.restore(),ye("vsign",p)}await l(.15);for(let h=0;h<90;h++){let p=o(384,96),x=r.pick(kl),g=!(x==="#ffffff"||x==="#fff6d0"||x==="#ffe14a");n.fillStyle=x,n.fillRect(0,0,384,96),r.chance(.3)&&(n.fillStyle=r.pick(Bl),n.fillRect(0,82,384,14)),n.fillStyle=g?"#ffffff":r.pick(["#d8262e","#1d4fbf","#111","#0f8f4f","#e05a00"]);let m=r.pick(qh),_=r.chance(.4);Me(n,m,_?384*.42:384/2,96/2-(_?0:2),64,_?384*.7:354,He),_&&(n.font=`bold 26px ${vn}`,Me(n,r.pick(Yh),384*.86,96/2,26,384*.24,vn)),n.restore(),ye("hsign",p)}await l(.3);for(let h=0;h<40;h++){let p=o(128,448);n.fillStyle="#202024",n.fillRect(0,0,128,448);let x=7;for(let g=0;g<x;g++){let m=g*(448/x);n.fillStyle=r.pick(kl.concat(["#ffffff","#ffffff"])),n.fillRect(4,m+3,120,448/x-6);let _=n.fillStyle;n.fillStyle=["#ffffff","#fff6d0","#ffe14a"].includes(_)?"#111":"#fff",Me(n,`${x+1-g}F`,20,m+448/x/2,20,30,vn),Me(n,r.pick(Cd),76,m+448/x/2,28,84,He)}n.restore(),ye("tenant",p)}for(let h=0;h<40;h++){let p=o(512,256),x=r.pick(["#ff3b6b","#2a6bff","#00b894","#ffb400","#8e44ff","#111","#e84118","#0fb9b1","#ffffff"]),g=r.pick(["#ffd32a","#ff9ff3","#48dbfb","#1e272e","#ffffff","#5f27cd","#ff6b6b"]),m=n.createLinearGradient(0,0,512,256);m.addColorStop(0,x),m.addColorStop(1,g),n.fillStyle=m,n.fillRect(0,0,512,256);for(let _=0;_<4;_++)n.globalAlpha=.25+r.next()*.3,n.fillStyle=r.pick(["#fff","#000","#ffd32a","#ff3b6b"]),n.beginPath(),n.arc(r.range(0,512),r.range(0,256),r.range(30,140),0,7),n.fill();if(n.globalAlpha=1,r.chance(.5)){n.fillStyle="rgba(20,20,30,0.85)";let _=r.range(512*.6,512*.85);n.beginPath(),n.arc(_,80,38,0,7),n.fill(),n.beginPath(),n.moveTo(_-70,256),n.quadraticCurveTo(_,90,_+70,256),n.fill()}n.fillStyle="#fff",n.shadowColor="rgba(0,0,0,0.5)",n.shadowBlur=8,Me(n,r.pick(Zh),512*.36,256*.42,72,512*.62,He),n.shadowBlur=0,n.fillStyle=r.pick(["#fff","#111","#ffd32a"]),Me(n,r.pick(Kh),512*.3,256*.78,40,512*.5,vn,"800"),n.restore(),ye("billboard",p)}await l(.5);for(let h=0;h<24;h++){let p=o(192,160),g=h%4!==3?h%5===0?"#f0f0e8":"#e0261e":"#f5ecd0",m=n.createLinearGradient(0,0,0,160);m.addColorStop(0,"#1a1a1a"),m.addColorStop(.1,g),m.addColorStop(.9,g),m.addColorStop(1,"#1a1a1a"),n.fillStyle=m,n.fillRect(0,0,192,160),n.globalAlpha=.18,n.fillStyle="#000";for(let v=18;v<146;v+=9)n.fillRect(0,v,192,2);n.globalAlpha=1,n.fillStyle=g==="#e0261e"?"#111":"#c81e1e";let _=Jh[h%Jh.length];[..._].length<=2?(Oi(n,_,192/4,20,58,120,hr),Oi(n,_,576/4,20,58,120,hr)):Oi(n,_,192/2,16,40,128,hr),n.restore(),ye("lantern",p)}for(let h=0;h<4;h++){let p=o(128,128),x=n.createLinearGradient(0,0,0,128);x.addColorStop(0,"#7a2a40"),x.addColorStop(.15,"#ffc2d4"),x.addColorStop(.85,"#ffb0c8"),x.addColorStop(1,"#7a2a40"),n.fillStyle=x,n.fillRect(0,0,128,128),n.fillStyle="#d0406a";for(let g=0;g<5;g++)n.beginPath(),n.arc(20+g*22,64+Math.sin(g)*20,7,0,7),n.fill();n.restore(),ye("bonbori",p)}for(let h=0;h<16;h++){let p=o(256,128),x=r.pick(["#1d2d5c","#7a1a1a","#202020","#5a3a12","#2c4a2a","#f0eadc"]);n.fillStyle=x,n.fillRect(0,0,256,128),n.fillStyle=x==="#f0eadc"?"#7a1a1a":"#f2ede0";let g=r.pick(["\u30E9\u30FC\u30E1\u30F3","\u3046\u3069\u3093","\u305D\u3070","\u5BFF\u53F8","\u5929\u3077\u3089","\u3084\u304D\u3068\u308A","\u304A\u3067\u3093","\u9152","\u7518\u5473","\u5B9A\u98DF","\u6E6F","\u5C45\u9152\u5C4B"]);Me(n,g,256/2,128*.55,56,226,hr),n.fillStyle="#000";for(let m=1;m<4;m++)n.fillRect(256*m/4-2,26,4,102);n.restore(),ye("noren",p)}for(let h=0;h<24;h++){let p=o(64,256),x=r.pick(["#e8262e","#1d4fbf","#ffd21f","#0f8f4f","#ffffff","#f27a1a","#ff4fa3"]);n.fillStyle=x,n.fillRect(0,0,64,256),n.fillStyle=x==="#ffffff"||x==="#ffd21f"?"#d8262e":"#ffffff",Oi(n,r.pick(["\u55B6\u696D\u4E2D","\u30E9\u30FC\u30E1\u30F3","\u5927\u7279\u4FA1","\u713C\u8089","\u65B0\u767A\u58F2","\u751F\u30D3\u30FC\u30EB","\u30E9\u30F3\u30C1","\u796D","\u30BB\u30FC\u30EB","\u305F\u3053\u713C"]),64/2,10,40,236,He),n.restore(),ye("nobori",p)}await l(.65);for(let h of zl){let p=o(768,96);n.fillStyle="#ffffff",n.fillRect(0,0,768,96);let x=96/6;h.stripes.forEach((g,m)=>{n.fillStyle=g,n.fillRect(0,96-x*(3-m),768,x)}),n.fillStyle=h.bg,n.fillRect(0,0,260,96-x*3),n.fillStyle=h.text,Me(n,h.name,130,(96-x*3)/2,40,240,vn,"900"),n.fillStyle="#333",Me(n,h.jp,500,(96-x*3)/2,34,400,He),n.restore(),ye("konbini",p,"konbini_"+h.name)}for(let h of _a){let p=o(512,128);n.fillStyle="#f8f8f6",n.fillRect(0,0,512,128),n.fillStyle="#2e9a3a",n.fillRect(0,102,512,10),n.fillStyle="#111",Me(n,h.jp,512/2,46,64,452,He),Me(n,h.name,512/2,98,26,452,vn,"600"),n.restore(),ye("station",p,"station_"+h.id)}for(let h of _a){let p=o(512,112);n.fillStyle="#163a24",n.fillRect(0,0,512,112),n.fillStyle="#3fbf5f",n.fillRect(0,0,18,112),n.fillStyle="#fff",Me(n,h.jp+"\u99C5",512/2+6,46,60,442,He),Me(n,h.name.toUpperCase()+" STA.",512/2+6,92,22,442,vn,"700"),n.restore(),ye("stationbig",p,"stationbig_"+h.id)}for(let h=0;h<8;h++){let p=o(128,256),x=r.pick(["#d8262e","#1d5fbf","#f2f2f2","#18a050","#202020","#f2a01a"]);n.fillStyle=x,n.fillRect(0,0,128,256),n.fillStyle="#eef6ff",n.fillRect(8,10,112,150);for(let g=0;g<4;g++)for(let m=0;m<7;m++)n.fillStyle=r.pick(["#d8262e","#2a6bff","#ffd21f","#00a86b","#8a5a2a","#ffffff","#ff7aa8","#202020"]),n.fillRect(12+m*15,18+g*36,11,24),n.fillStyle="#4a4a4a",n.fillRect(12+m*15,44+g*36,11,3);n.fillStyle="#222",n.fillRect(14,172,100,30),n.fillStyle="#ffcf3a",n.fillRect(88,178,16,18),n.fillStyle="#111",n.fillRect(18,214,92,32),n.restore(),ye("vending",p)}let c=[h=>{h.fillStyle="#d0201e",h.beginPath(),h.moveTo(8,10),h.lineTo(120,10),h.lineTo(64,116),h.closePath(),h.fill(),h.fillStyle="#fff",h.font=`bold 26px ${He}`,h.textAlign="center",h.fillText("\u6B62\u307E\u308C",64,48)},h=>{h.fillStyle="#d0201e",h.beginPath(),h.arc(64,64,58,0,7),h.fill(),h.fillStyle="#fff",h.fillRect(20,54,88,20)},h=>{h.fillStyle="#fff",h.beginPath(),h.arc(64,64,58,0,7),h.fill(),h.strokeStyle="#d0201e",h.lineWidth=12,h.stroke(),h.fillStyle="#1d3fbf",h.font=`bold 56px ${vn}`,h.textAlign="center",h.textBaseline="middle",h.fillText(r.pick(["30","40","50","20"]),64,66)},h=>{h.fillStyle="#1d4fbf",h.beginPath(),h.arc(64,64,58,0,7),h.fill(),h.fillStyle="#fff",h.beginPath(),h.moveTo(64,20),h.lineTo(92,60),h.lineTo(72,60),h.lineTo(72,106),h.lineTo(56,106),h.lineTo(56,60),h.lineTo(36,60),h.closePath(),h.fill()},h=>{h.fillStyle="#1d4fbf",h.fillRect(6,6,116,116),h.fillStyle="#fff",h.beginPath(),h.moveTo(20,110),h.lineTo(64,18),h.lineTo(108,110),h.closePath(),h.fill(),h.fillStyle="#1d4fbf",h.fillRect(40,70,48,10)},h=>{h.fillStyle="#ffd21f",h.beginPath(),h.moveTo(64,4),h.lineTo(124,64),h.lineTo(64,124),h.lineTo(4,64),h.closePath(),h.fill(),h.fillStyle="#111",h.font=`bold 40px ${vn}`,h.textAlign="center",h.textBaseline="middle",h.fillText("!",64,66)}];for(let h of c){let u=o(128,128);n.clearRect(0,0,128,128),h(n),n.restore(),ye("roadsign",u)}for(let h of["\u6B62\u307E\u308C","\u5F90\u884C","\u30B9\u30AF\u30FC\u30EB\u30BE\u30FC\u30F3","\u901A\u5B66\u8DEF","\u30D0\u30B9","\u30BF\u30AF\u30B7\u30FC"]){let p=o(128,384);n.clearRect(0,0,128,384),n.fillStyle=h==="\u30B9\u30AF\u30FC\u30EB\u30BE\u30FC\u30F3"||h==="\u901A\u5B66\u8DEF"?"#f6d23a":"#f2f2ee",n.save(),n.scale(1,1),Oi(n,h,128/2,8,110,368,He),n.restore(),n.restore(),ye("roadtext",p,"roadtext_"+h)}for(let h=0;h<20;h++){let p=o(320,96);n.fillStyle=r.pick(["#3a2414","#5a3a1e","#2a1a10","#e8dcc0"]),n.fillRect(0,0,320,96),n.strokeStyle="#c9a050",n.lineWidth=4,n.strokeRect(6,6,308,84),n.fillStyle=n.fillStyle==="#e8dcc0"?"#2a1a10":r.pick(["#f2e6c8","#e8c060"]),Me(n,$h[h%$h.length],320/2,96/2+2,60,280,hr),n.restore(),ye("kanban",p)}for(let h of Id){let p=o(512,96);n.fillStyle="#0d0f14",n.fillRect(0,0,512,96),n.fillStyle=r.pick(["#ffffff","#ff3b3b","#3bb0ff","#ffd23b"]),Me(n,h,512/2,96/2,70,492,He),n.restore(),ye("company",p)}for(let h of["\u4E00\u756A\u8857","\u3055\u304F\u3089\u901A\u308A","\u30BB\u30F3\u30C8\u30E9\u30EB\u30ED\u30FC\u30C9","\u30B4\u30FC\u30EB\u30C7\u30F3\u8857","\u601D\u3044\u51FA\u6A2A\u4E01","\u4EF2\u898B\u4E16","\u30BB\u30F3\u30BF\u30FC\u8857","\u4E2D\u592E\u901A\u308A"]){let p=o(640,112);n.fillStyle="#120808",n.fillRect(0,0,640,112),n.strokeStyle="#ff2a2a",n.lineWidth=6,n.shadowColor="#ff2a2a",n.shadowBlur=12,n.strokeRect(10,10,620,92),n.fillStyle="#ff3a3a",Me(n,h,640/2,112/2+4,72,580,He),n.restore(),ye("gate",p,"gate_"+h)}for(let h of Ul){let p=o(256,96);n.fillStyle="#1b3a6b",n.fillRect(0,0,256,96),n.fillStyle="#fff",Me(n,h.jp,256/2,38,44,236,He),Me(n,h.name,256/2,78,20,236,vn,"600"),n.restore(),ye("plaque",p,"plaque_"+h.id)}for(let h=0;h<30;h++){let p=o(96,128),x=r.pick(["#ffd21f","#ff3b6b","#29d8ff","#ffffff","#3bff9a","#ff8a1f"]);n.fillStyle=x,n.fillRect(0,0,96,128),n.fillStyle="#111",Me(n,r.pick(Zh),96/2,30,22,86,He),n.fillStyle=r.pick(["#111","#d8262e","#1d4fbf"]),n.fillRect(10,50,76,50),n.fillStyle="#fff",Me(n,r.pick(Kh),96/2,75,20,72,vn,"800"),n.restore(),ye("poster",p)}{let h=o(128,128);n.fillStyle="#20242a",n.fillRect(0,0,128,128),n.fillStyle="#f4f0e4",n.beginPath(),n.arc(64,64,58,0,7),n.fill(),n.fillStyle="#222";for(let u=0;u<12;u++){let d=u/12*Math.PI*2;n.fillRect(64+Math.sin(d)*48-2,64-Math.cos(d)*48-4,4,8)}n.restore(),ye("clock",h)}{let h=o(128,128);n.fillStyle="#1d4fbf",n.fillRect(0,0,128,128),n.fillStyle="#fff",n.font=`900 100px ${vn}`,n.textAlign="center",n.textBaseline="middle",n.fillText("P",64,70),n.restore(),ye("parking",h);let u=o(256,128);n.fillStyle="#ffd21f",n.fillRect(0,0,256,128),n.fillStyle="#111",Me(n,"\u7A7A",50,64,80,80,He),Me(n,"24\u6642\u9593 \xA5300",160,64,34,170,He),n.restore(),ye("coinparking",u);let d=o(128,128);n.fillStyle="#d0201e",n.fillRect(0,0,128,128),n.fillStyle="#fff",Me(n,"\u3012",64,64,90,100,He),n.restore(),ye("post",d);let p=o(256,96);n.fillStyle="#f4f4f4",n.fillRect(0,0,256,96),n.fillStyle="#1d3f9f",Me(n,"\u4EA4\u756A",128,40,50,200,He),Me(n,"KOBAN",128,80,22,200,vn,"700"),n.restore(),ye("koban",p);let x=o(192,64);n.fillStyle="#ffd21f",n.fillRect(0,0,192,64),n.fillStyle="#111",Me(n,"TAXI",96,34,44,170,vn,"900"),n.restore(),ye("taxi",x)}{let h=o(64,64,1);n.fillStyle="#050505",n.fillRect(0,0,64,64),n.restore(),ye("screenbase",h)}for(let h of["\u795E\u793E","\u7A32\u8377","\u516B\u5E61\u5BAE","\u5929\u6E80\u5BAE","\u5BFA"]){let u=o(96,256);n.fillStyle="#1b1b1b",n.fillRect(0,0,96,256),n.strokeStyle="#c9a050",n.lineWidth=5,n.strokeRect(6,6,84,244),n.fillStyle="#e8c868",Oi(n,h,48,16,60,224,hr),n.restore(),ye("shrineplaque",u)}await l(.9);let f=new kr(e);return f.colorSpace=ke,f.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),f.generateMipmaps=!0,f.minFilter=wn,f.needsUpdate=!0,t&&t(1),{texture:f,canvas:e}}var Vt={uAlbedoArr:{value:null},uEmissiveArr:{value:null},uNight:{value:0},uLamps:{value:0},uOcc:{value:.8},uWet:{value:0},uRain:{value:0},uTime:{value:0},uWind:{value:.4},uRefl:{value:null},uReflOn:{value:0},uReflMat:{value:new le},uRiverSdf:{value:null},uRiverRect:{value:new de(-1200,-1200,2400,2400)},uFadeFar:{value:260},uGlowBoost:{value:1},uFogDensity:{value:.0012},uFogColor:{value:new ft},uSignBoost:{value:1}},Ld=`
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
`;function J1(s,t){for(let n in Vt)s.uniforms[n]=Vt[n];let e=t.defines&&t.defines.DETAIL;s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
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
      uniform sampler2D uRefl; uniform float uReflOn; uniform sampler2D uRiverSdf; uniform vec4 uRiverRect; uniform float uFadeFar;
      varying vec4 vData; varying vec2 vTUv; varying vec3 vWPos; varying vec4 vReflCoord;
      ${Ld}`).replace("#include <map_fragment>",`
      int fl = int(vData.z + 0.5);
      ${e?`{
        float dd = distance(vWPos.xz, cameraPosition.xz);
        float fade = smoothstep(uFadeFar - 40.0, uFadeFar, dd);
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
      #include <opaque_fragment>`)}function Gl(s=!1,t={}){let e=new oi({vertexColors:!0,roughness:.92,metalness:0,envMapIntensity:1,side:t.doubleSide?un:Zn});return e.defines=s?{DETAIL:1}:{},e.onBeforeCompile=n=>J1(n,e),e.customProgramCacheKey=()=>"city"+(s?"D":"S")+(t.doubleSide?"2":"1"),e}function Qh(s,t=!1){let e=new oi({map:s,vertexColors:!0,roughness:.55,metalness:0,alphaTest:.5,side:Zn});return e.defines=t?{DETAIL:1}:{},e.onBeforeCompile=n=>{for(let i in Vt)n.uniforms[i]=Vt[i];n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
        attribute vec4 aData; varying vec4 vData; varying vec3 vWPos;`).replace("#include <project_vertex>",`#include <project_vertex>
        vData = aData; vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
        uniform float uNight; uniform float uLamps; uniform float uTime; uniform float uFadeFar; uniform float uSignBoost;
        varying vec4 vData; varying vec3 vWPos;
        ${Ld}`).replace("#include <map_fragment>",`#include <map_fragment>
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
        }`)},e.customProgramCacheKey=()=>"sign"+(t?"D":"S"),e}function tf(s=!0){return new me({uniforms:Vt,defines:s?{DETAIL:1}:{},vertexShader:`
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
      }`,transparent:!0,depthWrite:!1,blending:Pi,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}var yn=1,Dd=2,Mn=4,Hn=8,ui=16;var Ui=class{constructor(t=4096){this.cap=t,this.icap=t*2,this.n=0,this.ni=0,this.pos=new Float32Array(t*3),this.nrm=new Float32Array(t*3),this.uv=new Float32Array(t*2),this.col=new Uint8Array(t*4),this.dat=new Float32Array(t*4),this.idx=new Uint32Array(this.icap),this.ox=0,this.oy=0,this.oz=0,this.c=1,this.s=0,this.cr=255,this.cg=255,this.cb=255,this.layer=0,this.emis=0,this.flags=0,this.occ=0}get empty(){return this.ni===0}grow(t,e){if(this.n+t>this.cap){let n=this.cap*2;for(;this.n+t>n;)n*=2;let i=(r,a,o)=>{let l=new o(n*a);return l.set(r),l};this.pos=i(this.pos,3,Float32Array),this.nrm=i(this.nrm,3,Float32Array),this.uv=i(this.uv,2,Float32Array),this.col=i(this.col,4,Uint8Array),this.dat=i(this.dat,4,Float32Array),this.cap=n}if(this.ni+e>this.icap){let n=this.icap*2;for(;this.ni+e>n;)n*=2;let i=new Uint32Array(n);i.set(this.idx),this.idx=i,this.icap=n}}at(t,e,n,i=0){return this.ox=t,this.oy=e,this.oz=n,this.c=Math.cos(i),this.s=Math.sin(i),this}reset(){return this.at(0,0,0,0)}rgb(t,e,n){return this.cr=ef(t*255),this.cg=ef(e*255),this.cb=ef(n*255),this}hex(t){return typeof t=="string"&&(t=parseInt(t.slice(1),16)),this.cr=Hl[t>>16&255],this.cg=Hl[t>>8&255],this.cb=Hl[t&255],this}white(){return this.cr=this.cg=this.cb=255,this}mat(t,e=0,n=0,i=0){return this.layer=t,this.emis=e,this.flags=n,this.occ=i,this}vert(t,e,n,i,r,a,o,l){let c=this.n++,f=this.c,h=this.s,u=c*3;this.pos[u]=this.ox+t*f+n*h,this.pos[u+1]=this.oy+e,this.pos[u+2]=this.oz-t*h+n*f,this.nrm[u]=i*f+a*h,this.nrm[u+1]=r,this.nrm[u+2]=-i*h+a*f,this.uv[c*2]=o,this.uv[c*2+1]=l;let d=c*4;return this.col[d]=this.cr,this.col[d+1]=this.cg,this.col[d+2]=this.cb,this.col[d+3]=255,this.dat[d]=this.layer,this.dat[d+1]=this.emis,this.dat[d+2]=this.flags,this.dat[d+3]=this.occ,c}tri(t,e,n){let i=this.ni;this.idx[i]=t,this.idx[i+1]=e,this.idx[i+2]=n,this.ni+=3}quad(t,e,n,i,r,a,o,l,c,f,h,u,d=0,p=0,x=1,g=1){this.grow(4,6);let m=i-t,_=r-e,v=a-n,y=f-t,S=h-e,w=u-n,M=_*w-v*S,b=v*y-m*w,L=m*S-_*y,R=Math.hypot(M,b,L)||1;M/=R,b/=R,L/=R;let I=this.vert(t,e,n,M,b,L,d,p);return this.vert(i,r,a,M,b,L,x,p),this.vert(o,l,c,M,b,L,x,g),this.vert(f,h,u,M,b,L,d,g),this.tri(I,I+1,I+2),this.tri(I,I+2,I+3),this}wall(t,e,n,i,r,a,o,l,c,f){return this.quad(t,r,e,n,r,i,n,a,i,t,a,e,o,l,c,f),this}wallT(t,e,n,i,r,a,o,l,c=0,f=0){let h=Math.hypot(n-t,i-e);return this.wall(t,e,n,i,r,a,c/o,(r+f)/l,(c+h)/o,(a+f)/l),this}flat(t,e,n,i,r,a=4,o=!1){let l=t/a,c=n/a,f=-i/a,h=-e/a;return o?this.quad(t,r,e,n,r,e,n,r,i,t,r,i,l,h,c,f):this.quad(t,r,i,n,r,i,n,r,e,t,r,e,l,f,c,h),this}flatUV(t,e,n,i,r,a=0,o=0,l=1,c=1){return this.quad(t,r,i,n,r,i,n,r,e,t,r,e,a,o,l,c),this}box(t,e,n,i,r,a,o=null){let l=o&&o.tile||$1(this.layer),c=o&&o.sides!==void 0?o.sides:15,f=!o||o.top!==!1,h=o&&o.bottom,u=this.layer,d=o&&o.sideLayer!==void 0?o.sideLayer:u,p=o&&o.topLayer!==void 0?o.topLayer:u;return this.layer=d,c&1&&this.wallT(i,n,t,n,e,r,l,l,-i),c&2&&this.wallT(i,a,i,n,e,r,l,l,-a),c&4&&this.wallT(t,a,i,a,e,r,l,l,t),c&8&&this.wallT(t,n,t,a,e,r,l,l,n),this.layer=p,f&&this.flat(t,n,i,a,r,o&&o.topTile||l),h&&this.flat(t,n,i,a,e,l,!0),this.layer=u,this}cbox(t,e,n,i,r,a,o){return this.box(t-i/2,e,n-a/2,t+i/2,e+r,n+a/2,o),this}beam(t,e,n,i,r,a,o,l){let c=i-t,f=a-n,h=r-e,u=Math.hypot(c,f)||1e-6,d=-f/u*o/2,p=c/u*o/2,x=l/2,g=[t+d,e-x,n+p],m=[t-d,e-x,n-p],_=[t-d,e+x,n-p],v=[t+d,e+x,n+p],y=[g[0]+c,g[1]+h,g[2]+f],S=[m[0]+c,m[1]+h,m[2]+f],w=[_[0]+c,_[1]+h,_[2]+f],M=[v[0]+c,v[1]+h,v[2]+f],b=(L,R,I,N)=>this.quad(L[0],L[1],L[2],R[0],R[1],R[2],I[0],I[1],I[2],N[0],N[1],N[2],0,0,u/2,.5);return b(v,M,w,_),b(m,S,y,g),b(g,y,M,v),b(_,w,S,m),this}cyl(t,e,n,i,r,a,o=8,l=1,c=1){this.grow(o*4+2*(o+1),o*12);let f=e+a;for(let h=0;h<o;h++){let u=h/o*Math.PI*2,d=(h+1)/o*Math.PI*2,p=Math.cos(u),x=Math.sin(u),g=Math.cos(d),m=Math.sin(d),_=Math.cos((u+d)/2),v=Math.sin((u+d)/2),y=this.n,S=(i-r)/a,w=Math.hypot(1,S);this.vert(t+p*i,e,n+x*i,p/w,S/w,x/w,h/o*c,0),this.vert(t+g*i,e,n+m*i,g/w,S/w,m/w,(h+1)/o*c,0),this.vert(t+g*r,f,n+m*r,g/w,S/w,m/w,(h+1)/o*c,1),this.vert(t+p*r,f,n+x*r,p/w,S/w,x/w,h/o*c,1),this.tri(y,y+2,y+1),this.tri(y,y+3,y+2)}return l&1&&r>0&&this.disc(t,f,n,r,o,!1),l&2&&i>0&&this.disc(t,e,n,i,o,!0),this}cylUV(t,e,n,i,r,a,o,l,c,f,h,u){let d=e+o/2;for(let p=0;p<2;p++){let x=p?d:e,g=p?e+o:d,m=p?r:i,_=p?a:r,v=p?(f+u)/2:f,y=p?u:(f+u)/2;this.grow(l*4,l*6);for(let S=0;S<l;S++){let w=S/l*Math.PI*2,M=(S+1)/l*Math.PI*2,b=Math.cos(w),L=Math.sin(w),R=Math.cos(M),I=Math.sin(M),N=c+(h-c)*(S/l),B=c+(h-c)*((S+1)/l),C=this.n,G=p?.3:-.3;this.vert(t+b*m,x,n+L*m,b,G,L,N,v),this.vert(t+R*m,x,n+I*m,R,G,I,B,v),this.vert(t+R*_,g,n+I*_,R,G,I,B,y),this.vert(t+b*_,g,n+L*_,b,G,L,N,y),this.tri(C,C+2,C+1),this.tri(C,C+3,C+2)}}return this}disc(t,e,n,i,r=8,a=!1){this.grow(r+1,r*3);let o=a?-1:1,l=this.vert(t,e,n,0,o,0,.5,.5);for(let c=0;c<r;c++){let f=c/r*Math.PI*2;this.vert(t+Math.cos(f)*i,e,n+Math.sin(f)*i,0,o,0,.5+Math.cos(f)*.5,.5+Math.sin(f)*.5)}for(let c=0;c<r;c++){let f=l+1+c,h=l+1+(c+1)%r;a?this.tri(l,f,h):this.tri(l,h,f)}return this}blob(t,e,n,i,r,a,o=7,l=5,c=.15,f=1){this.grow((o+1)*(l+1),o*l*6);let h=this.n,u=f*9301+49297,d=()=>(u=(u*9301+49297)%233280,u/233280),p=[];for(let x=0;x<=o;x++)p.push(1+(d()-.5)*c*2);for(let x=0;x<=l;x++){let g=x/l*Math.PI,m=Math.sin(g),_=Math.cos(g);for(let v=0;v<=o;v++){let y=v/o*Math.PI*2,S=x===0||x===l?1:p[v%o]*(1+(d()-.5)*c),w=Math.cos(y)*m,M=_,b=Math.sin(y)*m;this.vert(t+w*i*S,e+M*r*S,n+b*a*S,w,M,b,v/o*2,x/l*2)}}for(let x=0;x<l;x++)for(let g=0;g<o;g++){let m=h+x*(o+1)+g,_=m+o+1;this.tri(m,m+1,_),this.tri(m+1,_+1,_)}return this}hipRoof(t,e,n,i,r,a,o=.4,l=3){t-=o,e-=o,n+=o,i+=o;let c=n-t,f=i-e,h=r+a;if(c>=f){let u=f/2,d=t+u,p=n-u,x=(e+i)/2;this.quad(t,r,i,n,r,i,p,h,x,d,h,x,0,0,c/l,u/l*1.3),this.quad(n,r,e,t,r,e,d,h,x,p,h,x,0,0,c/l,u/l*1.3),this.triFace(n,r,i,n,r,e,p,h,x,f/l,u/l),this.triFace(t,r,e,t,r,i,d,h,x,f/l,u/l)}else{let u=c/2,d=e+u,p=i-u,x=(t+n)/2;this.quad(n,r,i,n,r,e,x,h,d,x,h,p,0,0,f/l,u/l*1.3),this.quad(t,r,e,t,r,i,x,h,p,x,h,d,0,0,f/l,u/l*1.3),this.triFace(t,r,i,n,r,i,x,h,p,c/l,u/l),this.triFace(n,r,e,t,r,e,x,h,d,c/l,u/l)}return this}gableRoof(t,e,n,i,r,a,o,l=.4,c=3,f=null){t-=l,e-=l,n+=l,i+=l;let h=r+a;if(o){let u=(e+i)/2,d=n-t,p=(i-e)/2;this.quad(t,r,i,n,r,i,n,h,u,t,h,u,0,0,d/c,p/c*1.3),this.quad(n,r,e,t,r,e,t,h,u,n,h,u,0,0,d/c,p/c*1.3);let x=this.layer;f!==null&&(this.layer=f),this.triFace(n-l,r,i-l,n-l,r,e+l,n-l,h,u,1,1),this.triFace(t+l,r,e+l,t+l,r,i-l,t+l,h,u,1,1),this.layer=x}else{let u=(t+n)/2,d=i-e,p=(n-t)/2;this.quad(n,r,i,n,r,e,u,h,e,u,h,i,0,0,d/c,p/c*1.3),this.quad(t,r,e,t,r,i,u,h,i,u,h,e,0,0,d/c,p/c*1.3);let x=this.layer;f!==null&&(this.layer=f),this.triFace(t+l,r,i-l,n-l,r,i-l,u,h,i-l,1,1),this.triFace(n-l,r,e+l,t+l,r,e+l,u,h,e+l,1,1),this.layer=x}return this}triFace(t,e,n,i,r,a,o,l,c,f=1,h=1){this.grow(3,3);let u=i-t,d=r-e,p=a-n,x=o-t,g=l-e,m=c-n,_=d*m-p*g,v=p*x-u*m,y=u*g-d*x,S=Math.hypot(_,v,y)||1;_/=S,v/=S,y/=S;let w=this.vert(t,e,n,_,v,y,0,0);return this.vert(i,r,a,_,v,y,f,0),this.vert(o,l,c,_,v,y,f/2,h),this.tri(w,w+1,w+2),this}sign(t,e,n,i,r,a,o,l=!1,c=!0){let f=Math.cos(a),h=Math.sin(a),u=f*i/2,d=-h*i/2,p=h*.002,x=f*.002;return this.quad(t-u+p,e,n-d+x,t+u+p,e,n+d+x,t+u+p,e+r,n+d+x,t-u+p,e+r,n-d+x,o.u0,o.v0,o.u1,o.v1),l&&(c?this.quad(t+u-p,e,n+d-x,t-u-p,e,n-d-x,t-u-p,e+r,n-d-x,t+u-p,e+r,n+d-x,o.u0,o.v0,o.u1,o.v1):this.quad(t+u-p,e,n+d-x,t-u-p,e,n-d-x,t-u-p,e+r,n-d-x,t+u-p,e+r,n+d-x,o.u1,o.v0,o.u0,o.v1)),this}toGeometry(){let t=new we,e=this.n;return t.setAttribute("position",new Ne(this.pos.slice(0,e*3),3)),t.setAttribute("normal",new Ne(this.nrm.slice(0,e*3),3)),t.setAttribute("uv",new Ne(this.uv.slice(0,e*2),2)),t.setAttribute("color",new Ne(this.col.slice(0,e*4),4,!0)),t.setAttribute("aData",new Ne(this.dat.slice(0,e*4),4)),t.setIndex(new Ne(this.idx.slice(0,this.ni),1)),t.computeBoundingSphere(),t.computeBoundingBox(),t}clear(){this.n=0,this.ni=0,this.reset()}},Hl=new Uint8Array(256);for(let s=0;s<256;s++){let t=s/255;Hl[s]=Math.round((t<=.04045?t/12.92:Math.pow((t+.055)/1.055,2.4))*255)}function ef(s){return s<0?0:s>255?255:s|0}function $1(s){let t=lr[s];return t&&t.tile||4}var $t=class s{constructor(t,e,n,i=0){this.ox=t,this.oz=e,this.oy=i,this.yaw=n,this.c=Math.round(Math.cos(n)*1e6)/1e6,this.s=Math.round(Math.sin(n)*1e6)/1e6}static forRect(t,e){switch(e){case"s":return Object.assign(new s(t.x0,t.z1,0),{W:t.x1-t.x0,D:t.z1-t.z0});case"n":return Object.assign(new s(t.x1,t.z0,Math.PI),{W:t.x1-t.x0,D:t.z1-t.z0});case"e":return Object.assign(new s(t.x1,t.z1,Math.PI/2),{W:t.z1-t.z0,D:t.x1-t.x0});default:return Object.assign(new s(t.x0,t.z0,-Math.PI/2),{W:t.z1-t.z0,D:t.x1-t.x0})}}wx(t,e){return this.ox+t*this.c+e*this.s}wz(t,e){return this.oz-t*this.s+e*this.c}use(t,e=0){return t.at(this.ox,this.oy+e,this.oz,this.yaw),t}rect(t,e,n,i){let r=this.wx(t,e),a=this.wz(t,e),o=this.wx(n,i),l=this.wz(n,i);return{x0:Math.min(r,o),z0:Math.min(a,l),x1:Math.max(r,o),z1:Math.max(a,l)}}box(t,e,n,i,r,a,o,l=0){let c=this.rect(e,i,r,o);t.box(c.x0,this.oy+n,c.z0,c.x1,this.oy+a,c.z1,l)}ramp(t,e,n,i,r,a,o,l,c=0){let f=this.rect(e,n,i,r),h=l==="+x"?1:l==="-x"?-1:0,u=l==="+z"?1:l==="-z"?-1:0,d=Math.round(h*this.c+u*this.s),p=Math.round(-h*this.s+u*this.c),x=d===1?0:d===-1?1:p===1?2:3;t.ramp(f.x0,this.oy+a,f.z0,f.x1,this.oy+o,f.z1,x,c)}light(t,e,n,i,r,a,o,l,c){t.light(this.wx(e,i),this.oy+n,this.wz(e,i),r,a,o,l,c)}},Ma=class{constructor(){this.pos=[],this.uv=[],this.col=[],this.glow=[],this.idx=[],this.n=0}get empty(){return this.n===0}_v(t,e,n,i,r,a,o,l,c,f,h,u){return this.pos.push(t,e,n),this.uv.push(i,r),this.col.push(a,o,l),this.glow.push(c,f,h,u),this.n++}pool(t,e,n,i,r,a,o,l=!1,c=1,f=1){let h=l?2:0,u=i*c,d=i*f,p=this._v(t-u,e,n+d,0,0,r.r,r.g,r.b,a,o,h,0);this._v(t+u,e,n+d,1,0,r.r,r.g,r.b,a,o,h,0),this._v(t+u,e,n-d,1,1,r.r,r.g,r.b,a,o,h,0),this._v(t-u,e,n-d,0,1,r.r,r.g,r.b,a,o,h,0),this.idx.push(p,p+1,p+2,p,p+2,p+3)}wallPool(t,e,n,i,r,a,o,l,c,f,h=!1){let u=h?2:0,d=-r*a/2,p=i*a/2,x=i*.03,g=r*.03,m=this._v(t-d+x,e-o/2,n-p+g,0,0,l.r,l.g,l.b,c,f,u,0);this._v(t+d+x,e-o/2,n+p+g,1,0,l.r,l.g,l.b,c,f,u,0),this._v(t+d+x,e+o/2,n+p+g,1,1,l.r,l.g,l.b,c,f,u,0),this._v(t-d+x,e+o/2,n-p+g,0,1,l.r,l.g,l.b,c,f,u,0),this.idx.push(m,m+1,m+2,m,m+2,m+3,m,m+2,m+1,m,m+3,m+2)}halo(t,e,n,i,r,a,o,l=!1){let c=this._v(t,e,n,0,0,r.r,r.g,r.b,a,o,l?3:1,i);this._v(t,e,n,1,0,r.r,r.g,r.b,a,o,l?3:1,i),this._v(t,e,n,1,1,r.r,r.g,r.b,a,o,l?3:1,i),this._v(t,e,n,0,1,r.r,r.g,r.b,a,o,l?3:1,i),this.idx.push(c,c+1,c+2,c,c+2,c+3)}toGeometry(){let t=new we;return t.setAttribute("position",new jt(this.pos,3)),t.setAttribute("uv",new jt(this.uv,2)),t.setAttribute("color",new jt(this.col,3)),t.setAttribute("aGlow",new jt(this.glow,4)),t.setIndex(this.idx),t.computeBoundingSphere(),t}},Vl=new ft;function re(s){return Vl.set(s).convertSRGBToLinear(),{r:Vl.r,g:Vl.g,b:Vl.b}}var Sa=class{constructor(t,e,n,i){this.mb=t,this.sb=e,this.gb=n,this.rng=i,this.cols=[],this.lights=[]}box(t,e,n,i,r,a,o=0){i-t<.001||a-n<.001||this.cols.push({t:0,x0:t,y0:e,z0:n,x1:i,y1:r,z1:a,m:o})}ramp(t,e,n,i,r,a,o,l=0){this.cols.push({t:1,x0:t,y0:e,z0:n,x1:i,y1:r,z1:a,d:o,m:l})}seg(t,e,n,i,r,a,o=.15,l=0){this.cols.push({t:2,ax:t,az:e,bx:n,bz:i,x0:Math.min(t,n)-o,x1:Math.max(t,n)+o,z0:Math.min(e,i)-o,z1:Math.max(e,i)+o,y0:r,y1:a,r:o,m:l})}light(t,e,n,i,r,a,o,l={}){let c=typeof i=="string"?re(i):i;this.lights.push({x:t,y:e,z:n,r:c.r,g:c.g,b:c.b,i:r,range:a,thr:o,always:!!l.always});let f=l.groundY!==void 0?l.groundY:.16;if(l.pool!==0){let h=l.pool||a*.55;this.gb.pool(t+(l.px||0),f+.02,n+(l.pz||0),h,c,(l.poolI||.3)*Math.min(1.6,r/3),o,!!l.always,l.sx||1,l.sz||1)}l.halo!==0&&this.gb.halo(t,e,n,l.halo||.6,c,l.haloI||.7,o,!!l.always)}};var fr=re("#ffcf8f"),j1=re("#ffb870"),Wl=re("#e8f0ff"),Q1=re("#f4f8ff"),US=re("#ffb060"),t_=re("#ffb0c8"),e_=re("#ff7a3c");function An(s,t,e,n,i,r){let a=s.mb;if(a.at(t,0,e,n).mat(A.METAL),i==="modern"){a.hex("#8a9096").cyl(0,0,0,.12,.08,7.6,6,1),a.beam(0,7.5,0,0,7.75,1.5,.1,.1),a.mat(A.WHITE,3.5,0,r).hex("#f4f8ff").cbox(0,7.55,1.6,.35,.08,.7),a.mat(A.METAL).hex("#5a6066").cbox(0,7.63,1.6,.42,.1,.8);let o=t+Math.sin(n)*1.6,l=e+Math.cos(n)*1.6;s.light(o,7.4,l,Q1,4,16,r,{pool:6.5,halo:.9,haloI:.5})}else if(i==="classic"){a.hex("#2c2f33").cyl(0,0,0,.14,.09,4.6,8,1),a.cbox(0,0,0,.4,.5,.4),a.beam(-.7,4.5,0,.7,4.5,0,.06,.06);for(let o of[-.7,.7]){a.mat(A.WHITE,3,0,r).hex("#fff1d0").cyl(o,4.05,0,.18,.22,.45,6,1),a.mat(A.METAL).hex("#2c2f33").cyl(o,4.5,0,.26,.04,.18,6,0);let l=t+Math.cos(n)*o,c=e-Math.sin(n)*o;s.light(l,4.3,c,fr,2.2,10,r,{pool:4.2,halo:.7})}}else if(i==="shop"){a.hex("#9aa0a6").cyl(0,0,0,.1,.08,5.5,6,1),a.mat(A.WHITE,3.2,0,r).hex("#ffffff").blob(0,5.7,0,.32,.32,.32,6,4,0,3);let o=Bt.nobori[Math.abs(Math.round(t*3+e*7))%Bt.nobori.length];s.sb.at(t,0,e,n).mat(0,1.2,0,r),s.sb.white().sign(.45,2.8,0,.6,1.9,Math.PI/2,o,!0),s.light(t,5.6,e,Wl,2.6,12,r,{pool:4.5,halo:.8})}else if(i==="pole"){a.hex("#b9b6ae").beam(0,5.2,0,0,5.4,1,.06,.06),a.mat(A.WHITE,2.6,0,r).hex("#e8f0ff").cbox(0,5.25,1.05,.18,.08,.4);let o=t+Math.sin(n)*1.05,l=e+Math.cos(n)*1.05;s.light(o,5.2,l,Wl,2.2,10,r,{pool:4.5,halo:.55})}else i==="lantern"&&(a.mat(A.WOOD).hex("#6a4a2e").cbox(0,0,0,.16,2.6,.16),a.mat(A.SHOJI,2.4,0,r).hex("#fff2d8").cbox(0,2.6,0,.42,.55,.42),a.mat(A.WOOD).hex("#3a2818").cbox(0,3.15,0,.55,.08,.55),s.light(t,2.85,e,j1,1.6,8,r,{pool:3.2,halo:.6}));a.reset()}function Nd(s,t,e,n,i=!1){let r=s.mb;r.at(t,0,e,n).mat(A.CONCRETE).hex("#bdbab2").cyl(0,0,0,.17,.12,9.2,7,1),r.mat(A.METAL).hex("#55585c"),r.cbox(0,8.4,0,1.8,.1,.1),r.cbox(0,7.5,0,1.4,.1,.1);for(let l of[-.8,-.3,.3,.8])r.hex("#e8e8e0").cyl(l,8.5,0,.04,.04,.12,4,1);if(i&&(r.hex("#8f9499").cyl(.32,6,0,.26,.26,.9,8,3),r.hex("#8f9499").cyl(-.32,6,0,.22,.22,.75,8,3)),s.rng.chance(.5)){let l=Bt.hsign[Math.floor(s.rng.next()*Bt.hsign.length)];s.sb.at(t,0,e,n).mat(0,.6,0,.5).white(),s.sb.sign(0,2.2,.19,.38,1.2,0,{u0:l.u0,v0:l.v0,u1:l.u0+(l.u1-l.u0)*.3,v1:l.v1},!1)}r.reset();let a=Math.cos(n),o=Math.sin(n);return[-.8,-.3,.3,.8].map((l,c)=>({x:t+l*a,y:c%3===0?8.5:8.55,z:e-l*o}))}function ur(s,t,e,n=.5,i=.035){s.reset().mat(A.WHITE).hex("#1b1c1e");let r=6,a=t.x,o=t.y,l=t.z;for(let c=1;c<=r;c++){let f=c/r,h=t.x+(e.x-t.x)*f,u=t.z+(e.z-t.z)*f,d=t.y+(e.y-t.y)*f-n*4*f*(1-f);s.beam(a,o,l,h,d,u,i,i),a=h,o=d,l=u}}function is(s,t,e,n,i=1){let r=s.mb,a=s.sb,o=s.rng;for(let l=0;l<i;l++){let c=(l-(i-1)/2)*1.05,f=Bt.vending[Math.floor(o.next()*Bt.vending.length)],h=o.pick(["#d8262e","#1d5fbf","#efefef","#18a050","#2a2a2a","#f2a01a"]);r.at(t,0,e,n).mat(A.PAINT).hex(h).box(c-.5,0,-.8,c+.5,1.83,0),r.mat(A.WHITE,2.4,Mn).hex("#f4f8ff").box(c-.42,1.83,-.6,c+.42,1.9,-.05),a.at(t,0,e,n).mat(0,1.6,Mn,0).white().sign(c,.05,.004,.96,1.76,0,f,!1)}r.reset(),s.light(t+Math.sin(n)*.6,1.2,e+Math.cos(n)*.6,Wl,1.6*Math.sqrt(i),6,0,{always:!0,pool:1.6+i*.5,halo:0,poolI:.8,px:Math.sin(n)*.5,pz:Math.cos(n)*.5}),s.box(Math.min(t-.6*i,t+.6*i),0,e-.6*i,t+.6*i,1.9,e+.6*i)}function dr(s,t,e,n,i){s.at(t,e,n,i).mat(A.PAINT).hex("#e4e4de").box(-.4,0,-.28,.4,.6,0),s.mat(A.GRATING).hex("#9a9a96").cyl(.08,.3,.005,.2,.2,.001,8,0),s.mat(A.METAL).hex("#4a4c4e").box(-.36,.06,0,.28,.54,.01,{sides:4,top:!1}),s.reset()}function sn(s,t,e,n,i=1,r=0){let a=s.mb,o=s.rng,l=Math.abs(Math.round(t*13+e*7))+1;if(a.at(t,r,e,o.next()*6.28),n==="bush"){a.mat(A.FOLIAGE,0,ui).hex(o.pick(["#3f6b2e","#4a7a34","#365f28"])).blob(0,.45*i,0,.8*i,.55*i,.8*i,6,4,.2,l),a.reset();return}let c=(n==="pine"?5:n==="cherry"?3.2:5.5)*i;if(a.mat(A.BARK).hex(n==="cherry"?"#4a3430":"#5a4636").cyl(0,0,0,.22*i,.13*i,c,6,0),n==="cherry"){for(let u=0;u<5;u++){let d=u/5*Math.PI*2+o.next(),p=Math.cos(d)*1.8*i,x=Math.sin(d)*1.8*i;a.mat(A.BARK).hex("#4a3430").beam(0,c-.4,0,p,c+.9*i,x,.12*i,.12*i)}let h=["#f6c6d3","#f2b6c8","#f9d6e0","#eeaabf"];a.mat(A.BLOSSOM,0,ui);for(let u=0;u<7;u++){let d=u/7*Math.PI*2+o.next()*.5,p=(u===0?0:o.range(1.3,2.4))*i;a.hex(o.pick(h)).blob(Math.cos(d)*p,c+o.range(.6,1.6)*i,Math.sin(d)*p,o.range(1.3,1.9)*i,o.range(.9,1.3)*i,o.range(1.3,1.9)*i,7,5,.25,l+u)}}else if(n==="pine"){a.mat(A.FOLIAGE,0,ui);for(let f=0;f<4;f++){let h=o.next()*6.28,u=o.range(.5,1.6)*i;a.hex(o.pick(["#2f4a2a","#3a5530","#29402a"])).blob(Math.cos(h)*u,c-.5+f*.7*i,Math.sin(h)*u,1.4*i,.45*i,1.2*i,7,3,.2,l+f)}}else{let f=n==="ginkgo"?["#9cb43c","#a9be48","#8aa634"]:n==="maple"?["#b8462a","#c85a2a","#a33a22"]:["#4c7a34","#58873c","#41692c","#5f8f42"];a.mat(A.FOLIAGE,0,ui);let h=n==="ginkgo";for(let u=0;u<4;u++){let d=o.next()*6.28,p=(u===0?0:o.range(.7,1.3))*i;a.hex(o.pick(f)).blob(Math.cos(d)*p,c+(h?u*.9:o.range(-.3,.8))*i,Math.sin(d)*p,(h?1.3:1.9)*i,(h?1.6:1.5)*i,(h?1.3:1.9)*i,7,5,.22,l+u)}}a.reset(),s.box(t-.25*i,r,e-.25*i,t+.25*i,r+c,e+.25*i)}function jn(s,t,e,n,i,r=1,a="lantern"){let o=Bt[a]||Bt.lantern,l=o[Math.abs(Math.round(t*7+n*3))%o.length];s.sb.at(t,e,n,0).mat(0,2.6,0,i).white(),s.sb.cylUV(0,0,0,.12*r,.24*r,.12*r,.62*r,8,l.u0,l.v0,l.u1,l.v1),s.sb.reset(),s.mb.at(t,e,n,0).mat(A.WHITE).hex("#151515").cyl(0,-.05*r,0,.13*r,.13*r,.06*r,6,3),s.mb.cyl(0,.6*r,0,.13*r,.13*r,.06*r,6,3),s.mb.reset();let c=a==="bonbori"?t_:e_;s.light(t,e+.3*r,n,c,1.2*r,5*r,i,{pool:1.8*r,halo:.55*r,haloI:.9})}function bs(s,t,e,n,i){s.at(t,0,e,n).mat(A.WHITE).hex("#1a1a1a"),s.cyl(-.55,.33,0,.33,.33,.04,8,0),s.cyl(.5,.33,0,.33,.33,.04,8,0),s.hex(i),s.beam(-.55,.35,0,0,.6,0,.05,.05),s.beam(0,.6,0,.5,.35,0,.05,.05),s.beam(0,.6,0,.45,.85,0,.05,.05),s.beam(-.55,.35,0,-.2,.85,0,.05,.05),s.hex("#222").cbox(-.2,.85,0,.25,.06,.12),s.beam(.45,.95,-.25,.45,.95,.25,.04,.04),s.hex("#9a9a9a").cbox(.62,.7,0,.3,.2,.3),s.reset()}function Xl(s,t,e){s.at(t,0,e,0).mat(A.METAL,0,Hn).hex("#c4c8cc").cyl(0,0,0,.11,.11,.85,8,0),s.blob(0,.85,0,.11,.08,.11,8,3,0,1),s.hex("#2a2a2a").cyl(0,.55,0,.115,.115,.05,8,0),s.reset()}function Fd(s,t,e,n){let i=s.mb;i.at(t,0,e,n).mat(A.PAINT).hex("#e86a1a").cyl(0,0,0,.05,.05,2.9,6,1),i.cbox(0,2.75,.05,.1,.1,.12),i.hex("#e86a1a").cyl(0,2.55,.18,.42,.42,.06,10,0),i.mat(A.METAL,0,Hn).hex("#d8e0e8").disc(0,2.58,.25,.36,10,!1),i.reset()}function nf(s,t,e,n){let i=Bt.nobori[Math.floor(s.rng.next()*Bt.nobori.length)];s.mb.at(t,0,e,n).mat(A.METAL).hex("#cfd2d4").cyl(0,0,0,.025,.025,2.6,4,1),s.mb.beam(0,2.55,0,.5,2.55,0,.02,.02),s.sb.at(t,0,e,n).mat(0,.25,0,.5).white().sign(.26,.6,0,.5,1.9,0,i,!0,!1),s.mb.reset()}function Vn(s,t,e,n){s.at(t,0,e,n).mat(A.WOOD).hex("#8a6a4a").box(-.9,.42,-.22,.9,.48,.22),s.box(-.9,.5,-.3,.9,.85,-.24),s.mat(A.METAL).hex("#3a3c3e").box(-.8,0,-.2,-.72,.42,.2).box(.72,0,-.2,.8,.42,.2),s.reset()}function ql(s,t,e,n){s.at(t,0,e,n).mat(A.PAINT),["#2a6bd8","#e0e0e0","#2aa060"].forEach((r,a)=>{s.hex(r).cyl((a-1)*.42,0,0,.18,.2,.85,8,1),s.hex("#222").cyl((a-1)*.42,.85,0,.21,.21,.04,8,1)}),s.reset()}function Yl(s,t,e,n=1,i){s.at(t,0,e,0).mat(A.CONCRETE).hex(i.pick(["#8a5a3a","#6a6a6a","#b8b0a0","#a04a2a"])).cyl(0,0,0,.2*n,.26*n,.38*n,7,1),s.mat(A.FOLIAGE,0,ui).hex(i.pick(["#4a7a34","#3f6b2e","#5a8a3a"])).blob(0,.6*n,0,.32*n,.32*n,.32*n,6,4,.3,Math.round(t*10)),s.reset()}function Od(s,t,e,n,i){let r=Bt.roadsign[i%Bt.roadsign.length];s.mb.at(t,0,e,n).mat(A.METAL).hex("#c8cccf").cyl(0,0,0,.04,.04,2.9,5,1),s.sb.at(t,0,e,n).mat(0,.15,0,1).white().sign(0,2.25,.05,.62,.62,0,r,!0,!1),s.mb.reset()}function Ud(s,t,e,n,i){s.reset().mat(A.PAINT).hex("#e8e8e2");let r=Math.hypot(n-t,i-e),a=Math.max(1,Math.round(r/2));for(let o=0;o<=a;o++){let l=o/a;s.at(t+(n-t)*l,0,e+(i-e)*l,0).cyl(0,0,0,.04,.04,.8,5,1)}s.reset(),s.beam(t,.75,e,n,.75,i,.05,.08),s.beam(t,.45,e,n,.45,i,.05,.08)}function zd(s,t,e,n){let i=s.mb;i.at(t,0,e,n).mat(A.PAINT).hex("#e0e0dc").box(-.5,0,-.5,.5,.15,.5),i.mat(A.WHITE_GLOSS,0,Hn).hex("#a8c8c0").box(-.48,.15,-.48,.48,2.2,.48,{top:!1}),i.mat(A.PAINT).hex("#2a8a5a").box(-.52,2.2,-.52,.52,2.4,.52),i.mat(A.WHITE,2,0,.3).hex("#ffffff").box(-.3,2.2,-.3,.3,2.22,.3,{top:!1,bottom:!0}),i.mat(A.PAINT).hex("#3aa86a").box(-.2,1,-.45,.2,1.5,-.3),i.reset(),s.box(t-.52,0,e-.52,t+.52,2.4,e+.52)}function Bd(s,t,e,n){s.at(t,0,e,n).mat(A.PAINT).hex("#d0201e").cyl(0,0,0,.08,.08,.7,6,1),s.box(-.25,.7,-.22,.25,1.35,.22),s.hex("#111").box(-.15,1.15,.22,.15,1.2,.23,{sides:4}),s.reset()}function kd(s,t,e,n){let i=s.mb;i.at(t,0,e,n).mat(A.METAL).hex("#6a7076"),i.box(-2,0,-.9,-1.92,2.5,-.82).box(1.92,0,-.9,2,2.5,-.82),i.mat(A.PAINT).hex("#e8eaec").box(-2.2,2.5,-1.2,2.2,2.62,.4),i.mat(A.WHITE_GLOSS,0,Hn).hex("#9fbfcf").box(-2,.3,-.9,2,2.4,-.86),i.mat(A.WHITE,2.2,0,.2).hex("#ffffff").box(-1.6,2.48,-.6,1.6,2.5,-.2,{top:!1,bottom:!0}),i.reset(),Vn(i,t+Math.sin(n)*-.5,e+Math.cos(n)*-.5,n),s.mb.at(t,0,e,n).mat(A.METAL).hex("#c8ccce").cyl(2.6,0,-.3,.05,.05,2.6,6,1),s.mb.mat(A.PAINT).hex("#2a6ad8").cyl(2.6,2.3,-.3,.3,.3,.05,10,0),s.mb.reset(),s.light(t,2.4,e,Wl,1.2,6,.2,{pool:2.6,halo:0})}var Rn=Math.PI,n_=["F_TILE_WHITE","F_TILE_BEIGE","F_TILE_GREY","F_TILE_BROWN","F_TILE_PINK","F_PANEL_GREEN"],sf=["F_COMMERCIAL","F_COMMERCIAL","F_KARAOKE","F_TILE_WHITE","F_TILE_GREY","F_GLASS_DARK","F_TILE_BEIGE"],i_=["F_OFFICE_PUNCH","F_OFFICE_RIBBON","F_OFFICE_GRID","F_TILE_BEIGE","F_PANEL_GREEN","F_GLASS_SILVER"],s_=["F_GLASS_BLUE","F_GLASS_TEAL","F_GLASS_DARK","F_GLASS_SILVER","F_OFFICE_GRID","F_OFFICE_RIBBON"],qd=["#ff3b6b","#ff8a1f","#ffd21f","#3bff9a","#29d8ff","#4f7bff","#c44fff","#ff4fd8","#ffffff"];function zi(s,t){return A[s.pick(t)]}function Gd(s,t,e=t,n=t,i=t){return{x0:s.x0+t,z0:s.z0+e,x1:s.x1-n,z1:s.z1-i}}function Qn(s,t,e,n,i){let r={x0:s.x0,z0:s.z0,x1:s.x1,z1:s.z1};return t==="s"?(r.z1-=e,r.z0+=i,r.x0+=n,r.x1-=n):t==="n"?(r.z0+=e,r.z1-=i,r.x0+=n,r.x1-=n):t==="e"?(r.x1-=e,r.x0+=i,r.z0+=n,r.z1-=n):(r.x0+=e,r.x1-=i,r.z0+=n,r.z1-=n),r}var Yd={n:"s",s:"n",e:"w",w:"e"};function Zd(s,t,e){let n=s.dtype,i=s.x1-s.x0,r=s.z1-s.z0,a=s.front==="n"||s.front==="s"?i:r,o=s.front==="n"||s.front==="s"?r:i,l=i*r,c=t.stations.some(p=>Math.hypot(p.x-(s.x0+s.x1)/2,p.z-(s.z0+s.z1)/2)<220),f=s.block.edges[s.front].kind,h,u=e.next();s.interior&&l<140?h=e.chance(.5)?"parking":"garden":n==="towers"?h=l>1100?u<.75?"tower":"office":l>300?"office":"pencil":n==="office"?h=l>1200&&u<.35?"tower":l>280?"office":u<.7?"pencil":"apartment":n==="neon"||n==="entertainment"?s.corner&&u<.12&&l>120?h="konbini":l>900&&u<.5?h="dept":n==="entertainment"&&u<.18?h="hotel":a<7&&o<14?h="izakaya":u<.06?h="parking":h=a>13?"commercial":"pencil":n==="upscale"?l>700&&u<.45?h="dept":u<.15?h="office":h="commercial":n==="mixed"?s.corner&&u<.15&&l>120?h="konbini":u<.3?h="pencil":u<.55?h="apartment":u<.66?h=l>250?"office":"pencil":u<.74?h="apaato":u<.82?h="izakaya":u<.88?h="parking":h="house":n==="residential"?s.corner&&u<.08&&l>140&&f!=="alley"?h="konbini":u<.48?h="house":u<.66?h="apaato":u<.84?h="apartment":u<.9?h="parking":u<.93?h="shrine":u<.97?h="izakaya":h="garden":n==="oldtown"?u<.5?h="machiya":u<.68?h="izakaya":u<.84?h="house":u<.9?h="apaato":u<.94?h="shrine":h="apartment":n==="harbor"?h=u<.65?"warehouse":u<.85?"office":"parking":h="house",(h==="apartment"||h==="apaato")&&(a<9||o<9)&&(h=a<8?"izakaya":"pencil"),h==="house"&&(a<6||o<7)&&(h="izakaya"),h==="konbini"&&(a<10||o<9)&&(h="pencil"),h==="tower"&&(a<26||o<26)&&(h="office"),(h==="pencil"||h==="izakaya"||h==="machiya")&&(a<4||o<5)&&(h="garden");let d={type:h,lot:s,front:s.front,d:s.d,dt:n,seed:Math.floor(e.next()*1e9),shells:[],cols:[],occ:e.range(.35,1),screens:[],farSigns:[],nearStation:c};Kd[h](d,s,e,t);for(let p of d.shells)p.noCol||d.cols.push({t:0,x0:p.x0,y0:p.y0,z0:p.z0,x1:p.x1,y1:p.y1+(p.roofH||0)*.6,z1:p.z1,m:0});return d.h=d.shells.reduce((p,x)=>Math.max(p,x.y1+(x.roofH||0)),0),d.fp=d.fp||{x0:s.x0,z0:s.z0,x1:s.x1,z1:s.z1},d}function Bi(s,t,e,n={}){let i=s.lot,r={};for(let a of["n","e","s","w"]){let o=i.touch&&i.touch[a],l=a===t,c=l?e:o?n.side??e:n.blank??(n.allSides?e:A.F_BLANK);a===Yd[t]&&!o&&(c=n.back??(n.allSides?e:A.F_BLANK)),r[a]={L:c,g:(l||o&&n.groundSides)&&n.g!==void 0?n.g:n.gAll!==void 0?n.gAll:-1,gh:n.gh||4,bay:n.bay||3.4,fh:n.fh||3.3}}return r}function Ye(s,t,e,n,i,r=A.ROOF_CONCRETE,a={}){let o={x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1,y0:e,y1:n,f:i,roof:r,...a};return s.shells.push(o),o}var Kd={pencil(s,t,e){let n=s.dt==="entertainment"||s.dt==="neon",i=s.dt==="mixed"?e.int(3,7):s.dt==="office"||s.dt==="towers"?e.int(5,11):e.int(4,n?10:8)+(s.nearStation?e.int(0,3):0),r=3.3,a=4,o=Qn(t,t.front,e.range(0,.6),.25,.3);s.fp=o,s.floors=i,s.fh=r;let l=n?zi(e,sf):zi(e,n_.concat(sf)),c=n?A[e.pick(["G_SHOP","G_RESTAURANT","G_RESTAURANT","G_SHOP","G_SHUTTER"])]:A[e.pick(["G_SHOP","G_RESTAURANT","G_SHUTTER","G_APT_ENTRANCE"])],f=a+(i-1)*r;Ye(s,o,0,f,Bi(s,t.front,l,{g:c,gh:a,fh:r,bay:3.2,groundSides:!0})),s.signage=n?1:s.d.P.signs,Zl(s,e,f)},hotel(s,t,e){Kd.pencil(s,t,e),s.hotel=!0,s.shells[0].f[t.front].L=A.F_KARAOKE},commercial(s,t,e){let n=s.dt==="upscale",i=n?e.int(6,11):e.int(5,9)+(s.nearStation?e.int(0,3):0),r=n?3.8:3.4,a=n?5:4.2,o=Qn(t,t.front,n?0:e.range(0,.5),.3,.3);s.fp=o,s.floors=i,s.fh=r;let l=n?zi(e,["F_GLASS_SILVER","F_GLASS_DARK","F_PANEL_GREEN","F_TILE_WHITE","F_OFFICE_RIBBON","F_GLASS_TEAL"]):zi(e,sf),c=n?A.G_LOBBY:A[e.pick(["G_SHOP","G_RESTAURANT","G_SHOP"])],f=a+(i-1)*r;Ye(s,o,0,f,Bi(s,t.front,l,{g:c,gh:a,fh:r,bay:n?4:3.4,groundSides:!0})),s.signage=n?.5:1,Zl(s,e,f)},dept(s,t,e){let n=e.int(7,10),i=4.2,r=5.5,a=Qn(t,t.front,.5,.5,.5);s.fp=a,s.floors=n,s.fh=i;let o=zi(e,["F_BLANK","F_PANEL_GREEN","F_TILE_WHITE","F_GLASS_SILVER","F_TILE_BEIGE"]),l=r+(n-1)*i;Ye(s,a,0,l,Bi(s,t.front,o,{g:A.G_LOBBY,gh:r,fh:i,bay:4.2,groundSides:!0,side:o})),s.signage=1,Zl(s,e,l,!0)},office(s,t,e){let n=s.dt==="towers"?e.int(10,22):s.dt==="harbor"?e.int(4,9):e.int(7,16)+(s.nearStation?e.int(0,5):0),i=3.8,r=5,a=Qn(t,t.front,e.range(1,3),.8,.8);s.fp=a,s.floors=n,s.fh=i;let o=zi(e,i_),l=r+(n-1)*i,c=Bi(s,t.front,o,{g:A.G_LOBBY,gh:r,fh:i,bay:3.2,allSides:!0});if(e.chance(.35)&&n>9){let f=r+(n-e.int(2,4))*i;Ye(s,a,0,f,c);let h=Gd(a,Math.min(3,(a.x1-a.x0)*.12),Math.min(3,(a.z1-a.z0)*.12));Ye(s,h,f,l,Bi(s,t.front,o,{gh:0,fh:i,bay:3.2,allSides:!0}))}else Ye(s,a,0,l,c);s.signage=.3,s.company=e.chance(.55),s.plaza=!0},tower(s,t,e){let n=s.dt==="towers"?e.int(28,58):e.int(24,42),i=4,r=Qn(t,t.front,3,2,2);s.fp=r,s.floors=n,s.fh=i;let a=zi(e,s_),o=e.int(3,5),l=5.5+(o-1)*i;Ye(s,r,0,l,Bi(s,t.front,zi(e,["F_GLASS_DARK","F_OFFICE_GRID","F_TILE_BEIGE","F_GLASS_SILVER"]),{g:A.G_LOBBY,gh:5.5,fh:i,bay:3.6,allSides:!0,groundSides:!0}));let c=r.x1-r.x0,f=r.z1-r.z0,h=Math.min(c-6,e.range(24,42)),u=Math.min(f-6,e.range(24,42)),d=(r.x0+r.x1)/2+e.range(-1,1)*(c-h)*.25,p=(r.z0+r.z1)/2+e.range(-1,1)*(f-u)*.25,x={x0:d-h/2,x1:d+h/2,z0:p-u/2,z1:p+u/2},g=l+(n-o)*i,m=Bi(s,t.front,a,{gh:0,fh:i,bay:3.2,allSides:!0});if(e.chance(.4)){let _=l+Math.floor((n-o)*e.range(.55,.75))*i;Ye(s,x,l,_,m);let v=Gd(x,h*.12,u*.12);Ye(s,v,_,g,Bi(s,t.front,a,{gh:0,fh:i,bay:3.2,allSides:!0})),s.crown=v}else Ye(s,x,l,g,m),s.crown=x;s.top=g,s.helipad=e.chance(.4),s.company=e.chance(.4),s.plaza=!0,s.avLights=!0},apartment(s,t,e){let n=s.dt==="residential"?e.int(3,6):s.dt==="oldtown"?e.int(3,5):e.int(4,10),i=3,r=Qn(t,t.front,e.range(.8,2),.6,.4);s.fp=r,s.floors=n,s.fh=i;let a=$t.forRect(r,t.front);s.frame={W:a.W,D:a.D},s.corrFront=e.chance(.75);let o=1.5,l=1.1,c=n*i,f=a.W,h=a.D,u=f>12?2.6:0;s.stairW=u;let d=s.corrFront,p=d?-o:-0,x=d?-h+l:-h+o,g=d?p:-l,m=d?p:g,_=x,v=d?A.F_APT_CORRIDOR:A.F_APT_BALCONY,y=d?A.F_APT_BALCONY:A.F_APT_CORRIDOR,S=e.pick(["#ffffff","#f4ece0","#e8e8ee","#efe4dc","#e0e4e0"]);s.tint=S;let w=(I,N,B,C)=>a.rect(I,N,B,C),M={L:A.F_APT_PLAIN,g:-1,gh:0,bay:3,fh:i},b={L:v,g:-1,gh:0,bay:3,fh:i},L={L:y,g:-1,gh:0,bay:3,fh:i},R=I=>ba(t.front,I,L,M,M);u>0&&d?(Ye(s,w(0,_,f-u,m),0,c,R(b),A.ROOF_CONCRETE,{tint:S}),Ye(s,w(f-u,_,f,-o-3.6),0,c,R(M),A.ROOF_CONCRETE,{tint:S})):Ye(s,w(0,_,f,m),0,c,R(b),A.ROOF_CONCRETE,{tint:S}),s.local={corr:o,bal:l,zf:m,zb:_}},apaato(s,t,e){let i=Qn(t,t.front,e.range(1.4,2.2),.5,.6);s.fp=i,s.floors=2,s.fh=2.8;let r=$t.forRect(i,t.front),a=r.W,o=r.D;s.frame={W:a,D:o};let l=e.pick(["#e8dcc8","#f0ece4","#d8cfc0","#e6e0d0","#c8b8a0","#dfe4e8"]);s.tint=l;let c={L:A.F_APT_CORRIDOR,g:-1,gh:0,bay:3,fh:2.8},f={L:A.F_HOUSE_BEIGE,g:-1,gh:0,bay:3,fh:2.8},h={L:A.F_HOUSE_WHITE,g:-1,gh:0,bay:3,fh:2.8};Ye(s,r.rect(0,-o,a,-1.3),0,2.8*2,ba(t.front,c,h,f,f),A.ROOF_METAL,{tint:l,roofH:0}),s.local={corr:1.3}},house(s,t,e){let i=t.x1-t.x0,r=t.z1-t.z0,a=Qn(t,t.front,e.range(1.2,2.5),Math.min(.9,i*.08),Math.min(1.2,r*.1)),o=$t.forRect(a,t.front),l=Math.min(o.W,e.range(7,11)),c=Math.min(o.D,e.range(7,11)),f=e.range(0,o.W-l),h=o.rect(f,-c,f+l,0);s.fp=h,s.floors=2,s.fh=2.8;let d={L:A[e.pick(["F_HOUSE_WHITE","F_HOUSE_BEIGE","F_HOUSE_WHITE","F_HOUSE_DARK","F_HOUSE_BEIGE"])],g:-1,gh:0,bay:3.5,fh:2.8},p=A[e.pick(["ROOF_TILE_GREY","ROOF_TILE_BLUE","ROOF_TILE_BROWN","ROOF_TILE_GREY","ROOF_METAL"])],x=e.pick(["#ffffff","#f8f0e4","#eef0f2","#f4e8d8","#e8eef0"]),g=e.range(1.6,2.6);Ye(s,h,0,2.8*2,{n:d,e:d,s:d,w:d},p,{pitched:e.chance(.55)?"hip":"gable",roofH:g,tint:x}),s.wallRect={x0:t.x0+.2,z0:t.z0+.2,x1:t.x1-.2,z1:t.z1-.2},s.yard=!0},machiya(s,t,e){let i=Qn(t,t.front,e.range(.2,.8),.15,.5);s.fp=i,s.floors=2,s.fh=3;let r={L:A.F_WOOD_MACHIYA,g:A.G_WOODSHOP,gh:3.2,bay:3,fh:3},a={L:A.F_HOUSE_BEIGE,g:-1,gh:0,bay:3,fh:3};Ye(s,i,0,3.2+3,ba(t.front,r,a,a,a),A.ROOF_TILE_GREY,{pitched:"gableFront",roofH:e.range(1.6,2.2),tint:"#ffffff"}),s.lanterns=!0},izakaya(s,t,e){let i=Qn(t,t.front,e.range(0,.4),.15,.3);s.fp=i,s.floors=e.int(2,3),s.fh=3;let r=zi(e,["F_TILE_BROWN","F_TILE_GREY","F_HOUSE_DARK","F_WOOD_MACHIYA","F_TILE_WHITE","F_COMMERCIAL"]),a=A[e.pick(["G_RESTAURANT","G_WOODSHOP","G_RESTAURANT"])],o=3.4+(s.floors-1)*3;Ye(s,i,0,o,Bi(s,t.front,r,{g:a,gh:3.4,fh:3,bay:3,groundSides:!0})),s.lanterns=!0,s.signage=.8,Zl(s,e,o,!1,!0)},konbini(s,t,e){let n=$t.forRect(t,t.front),i=Math.min(n.W-.6,20),r=Math.min(n.D-.6,15),a=n.D-r>7,o=n.rect((n.W-i)/2,-n.D+.3,(n.W+i)/2,-n.D+.3+r);s.fp=o,s.floors=1,s.fh=4.5;let l=e.pick(zl);s.konbini=l;let c={L:A.G_KONBINI,g:-1,gh:0,bay:4,fh:4.5},f={L:A.PAINT,g:-1,gh:0,bay:4,fh:4.5};Ye(s,o,0,4.5,ba(t.front,c,f,f,f),A.ROOF_CONCRETE,{tint:"#f4f4f4"}),s.park=a},warehouse(s,t,e){let n=Qn(t,t.front,e.range(4,10),2,2);s.fp=n,s.floors=1,s.fh=10;let i=e.range(9,15),r={L:A.CORRUGATED,g:A.G_GARAGE,gh:5,bay:6,fh:5},a={L:A.CORRUGATED,g:-1,gh:0,bay:6,fh:5},o=e.pick(["#d0d8dc","#c8b8a0","#a8b8c8","#d8d0c0","#b0c0b8"]);Ye(s,n,0,i,ba(t.front,r,a,a,a),A.ROOF_METAL,{tint:o}),s.containers=e.chance(.6)},parking(s,t,e){s.fp={x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1},s.floors=0,s.parking=!0},garden(s,t,e){s.fp={x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1},s.floors=0,s.garden=!0},shrine(s,t,e){s.fp={x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1},s.floors=0,s.shrine=!0}};function ba(s,t,e,n,i){switch(s){case"s":return{s:t,n:e,w:n,e:i};case"n":return{n:t,s:e,e:n,w:i};case"e":return{e:t,w:e,s:n,n:i};default:return{w:t,e,n,s:i}}}function Zl(s,t,e,n=!1,i=!1){let r=s.signage||0,a=$t.forRect(s.fp,s.front);if(s.F=a,!i&&t.chance(.75*r)&&e>9){let o=Math.min(e-.5,4.5+t.range(6,18)),l=t.chance(.5)?.6:a.W-.6;s.farSigns.push({kind:"vsign",x:l,z:0,y0:4.4,y1:o,w:n?2.2:t.range(1.1,1.6),out:n?1.8:1.3,e:t.next(),col:t.pick(qd)})}if(!i&&t.chance((n?.7:.35)*r)&&a.W>6){let o=Math.min(a.W-1,n?16:t.range(6,11));s.farSigns.push({kind:"roof",x:a.W/2,z:-1.5,y0:e+1.2,w:o,hgt:o*.5,e:t.next()})}if(t.chance(.85*r)){let o=Math.min(s.floors-1,t.int(1,6));for(let l=0;l<o;l++){if(t.chance(.3))continue;let c=4.4+l*(s.fh||3.3)+.5;if(c+1>e)break;s.farSigns.push({kind:"hsign",x:a.W/2,z:.12,y0:c,w:Math.min(a.W-1,t.range(3,7)),hgt:t.range(.8,1.2),e:t.next()})}}if(n&&t.chance(.6)){let o=Math.min(a.W-2,t.range(10,18));s.screens.push({F:a,x:a.W/2,y0:Math.max(6,e*.45),w:o,h:o*.56})}}function Jd(s,t){for(let e of s.shells){let n=e.tint||"#ffffff";t.reset().hex(n);let i=s.occ;if(Kl(t,e.x1,e.z0,e.x0,e.z0,e,e.f.n,i),Kl(t,e.x1,e.z1,e.x1,e.z0,e,e.f.e,i),Kl(t,e.x0,e.z1,e.x1,e.z1,e,e.f.s,i),Kl(t,e.x0,e.z0,e.x0,e.z1,e,e.f.w,i),e.pitched){t.mat(e.roof).hex("#ffffff");let r=e.x1-e.x0,a=e.z1-e.z0;e.pitched==="hip"?t.hipRoof(e.x0,e.z0,e.x1,e.z1,e.y1,e.roofH,.5,2.5):e.pitched==="gableFront"?t.gableRoof(e.x0,e.z0,e.x1,e.z1,e.y1,e.roofH,s.front==="n"||s.front==="s",.6,2.5,A.F_BLANK_DARK):t.gableRoof(e.x0,e.z0,e.x1,e.z1,e.y1,e.roofH,r>a,.5,2.5,e.f.n.L)}else t.mat(e.roof).hex("#ffffff").flat(e.x0,e.z0,e.x1,e.z1,e.y1,6)}}function Kl(s,t,e,n,i,r,a,o){if(!a)return;let l=Math.hypot(n-t,i-e);if(l<.05)return;let c=r.y0,f=r.y1;if(a.g>=0&&a.gh>0){let u=lr[a.g],d=Math.max(1,Math.round(l/4));if(s.mat(a.g,0,0,1),s.wall(t,e,n,i,c,Math.min(f,c+a.gh),0,0,d/(u.bays||1),1),c+=a.gh,c>=f-.01)return}let h=lr[a.L];if(s.mat(a.L,0,0,o),h.bays){let u=Math.max(1,Math.round(l/a.bay)),d=(f-c)/(a.fh*h.floors);s.wall(t,e,n,i,c,f,0,0,u/h.bays,d)}else{let u=h.tile||4;s.wall(t,e,n,i,c,f,0,c/u,l/u,f/u)}}function $d(s,t,e){if(!s.farSigns.length)return;let n=s.F,i=new Le(s.seed+77);for(let r of s.farSigns){let a=i.range(.05,.6);if(r.kind==="vsign"){let o=Bt.vsign,l=o[Math.floor(r.e*o.length)],c=r.y1-r.y0,f=Math.min(r.w,c/4.2);n.use(t).mat(0,3,0,a).white(),t.sign(r.x,r.y0,r.out/2+.15,r.out,c,Rn/2,l,!0,!1),n.use(e).mat(A.METAL).hex("#2a2a2e"),e.box(r.x-.08,r.y0-.1,0,r.x+.08,r.y1+.1,.2),e.box(r.x-.12,r.y0-.25,.1,r.x+.12,r.y0,r.out+.25),e.box(r.x-.12,r.y1,.1,r.x+.12,r.y1+.25,r.out+.25)}else if(r.kind==="roof"){let o=Bt.billboard[Math.floor(r.e*Bt.billboard.length)];n.use(t).mat(0,1.6,0,a).white(),t.sign(r.x,r.y0,r.z,r.w,r.hgt,0,o,!1),n.use(e).mat(A.METAL).hex("#4a4c50"),e.box(r.x-r.w/2-.1,r.y0-.2,r.z-.25,r.x+r.w/2+.1,r.y0+r.hgt+.2,r.z-.02);for(let l=0;l<=3;l++){let c=r.x-r.w/2+r.w*l/3;e.box(c-.1,r.y0-1.3,r.z-1.6,c+.1,r.y0+r.hgt,r.z-1.4),e.beam(c,r.y0-1.2,r.z-1.5,c,r.y0+r.hgt*.8,r.z-.3,.08,.08)}e.beam(r.x-r.w/2,r.y0-.4,r.z-1.5,r.x+r.w/2,r.y0-.4,r.z-1.5,.12,.12)}else if(r.kind==="hsign"){let o=Bt.hsign[Math.floor(r.e*Bt.hsign.length)],l=Math.min(r.w,r.hgt*o.aspect);n.use(t).mat(0,2.2,0,a).white(),t.sign(r.x,r.y0,r.z,l,l/o.aspect,0,o,!1),n.use(e).mat(A.METAL).hex("#202024"),e.box(r.x-l/2-.08,r.y0-.08,0,r.x+l/2+.08,r.y0+l/o.aspect+.08,r.z-.01)}}e.reset(),t.reset()}function jd(s,t){let e=new Le(s.seed);t.rng=e;let n=Qd[s.type];if(n&&n(s,t,e),s.farSigns.length&&s.F){let i=s.F;for(let r of s.farSigns){let a=re(r.col||e.pick(qd));if(r.kind==="vsign")i.light(t,r.x,(r.y0+r.y1)/2,r.out/2+.2,a,2.6,12,.3,{pool:3.5,halo:0,poolI:.35,groundY:.18}),t.gb.wallPool(i.wx(r.x,.02),(r.y0+r.y1)/2,i.wz(r.x,.02),Math.sin(i.yaw),Math.cos(i.yaw),3.2,r.y1-r.y0+2,a,.18,.3);else if(r.kind==="roof"){for(let o=0;o<3;o++){let l=r.x-r.w/2+r.w*(o+.5)/3;i.use(t.mb).mat(A.WHITE,2.5,0,.3).hex("#fff2d0").box(l-.15,r.y0-.9,r.z+.6,l+.15,r.y0-.7,r.z+.9)}t.mb.reset()}}}}function ws(s,t,e=1,n="#c8c4bc",i=!1){let r=s.mb;r.reset().mat(A.CONCRETE).hex(n);let a=.22,o=t.y1;r.box(t.x0,o,t.z0,t.x1,o+e,t.z0+a),r.box(t.x0,o,t.z1-a,t.x1,o+e,t.z1),r.box(t.x0,o,t.z0+a,t.x0+a,o+e,t.z1-a),r.box(t.x1-a,o,t.z0+a,t.x1,o+e,t.z1-a),r.hex("#dcd8d0"),s.box(t.x0,o,t.z0,t.x1,o+e,t.z0+a),s.box(t.x0,o,t.z1-a,t.x1,o+e,t.z1),s.box(t.x0,o,t.z0,t.x0+a,o+e,t.z1),s.box(t.x1-a,o,t.z0,t.x1,o+e,t.z1)}function Es(s,t,e,n=1){let i=s.mb,r=t.x1-t.x0,a=t.z1-t.z0,o=t.y1;if(r<4||a<4)return;let l=Math.min(8,Math.floor(r*a/30*n)+1);for(let c=0;c<l;c++){let f=e.range(t.x0+1,t.x1-1),h=e.range(t.z0+1,t.z1-1),u=e.next();if(u<.45)dr(i,f,o,h,e.pick([0,Rn/2,Rn,-Rn/2]));else if(u<.6&&r>6){i.reset().mat(A.METAL).hex("#7a8088");for(let[d,p]of[[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])i.box(f+d-.06,o,h+p-.06,f+d+.06,o+1.2,h+p+.06);i.mat(A.PAINT).hex(e.pick(["#d8dcd8","#c8d0d8","#e0d8c8"])).cyl(f,o+1.2,h,.9,.9,1.5,10,1),s.box(f-.9,o,h-.9,f+.9,o+2.7,h+.9)}else if(u<.75){let d=e.range(2.5,4),p=e.range(2.5,4),x=xe(f-d/2,t.x0+.4,t.x1-d-.4),g=xe(h-p/2,t.z0+.4,t.z1-p-.4);if(d>r-1||p>a-1)continue;i.reset().mat(A.F_BLANK).hex("#d0ccc4").box(x,o,g,x+d,o+2.8,g+p,{tile:4,topLayer:A.ROOF_CONCRETE}),s.box(x,o,g,x+d,o+2.8,g+p)}else u<.88?(i.reset().mat(A.METAL).hex("#9aa0a6").cyl(f,o,h,.04,.03,e.range(2.5,5),4,1),i.beam(f-.6,o+2.2,h,f+.6,o+2.2,h,.03,.03),i.beam(f-.4,o+2.6,h,f+.4,o+2.6,h,.03,.03)):(i.reset().mat(A.PAINT).hex("#e8e8e8").cyl(f,o,h,.05,.05,1,4,1),i.at(f,o+1,h,e.next()*6).cyl(0,0,.1,.02,.5,.25,8,1))}i.reset()}function Hd(s,t,e,n,i){let r=$t.forRect(e,t.front);for(let a=0;a<i;a++){let o=n.chance(.5),l=-n.range(1,r.D-1),c=n.range(3.5,Math.max(4,e.y1-2)),f=o?-0:r.W,h=r.yaw+(o?-Rn/2:Rn/2);dr(s.mb,r.wx(f,l),c,r.wz(f,l),h)}}function r_(s,t,e,n,i,r,a){let o=s.mb;t.use(o).mat(A.PAINT).hex(a),o.quad(e,i,0,n,i,0,n,i-.5,r,e,i-.5,r,0,0,1,1),o.quad(n,i,0,e,i,0,e,i-.5,r,n,i-.5,r,0,0,1,1),o.box(e,i-.8,r-.02,n,i-.5,r,{top:!1}),o.reset()}function wa(s,t,e,n,i=4){let r=e.W;if(r<3)return;let a=Bt.hsign[Math.floor(n.next()*Bt.hsign.length)],o=Math.min(r-.4,(i-3.2)*a.aspect*1.4,8),l=o/a.aspect;e.use(s.sb).mat(0,2,0,n.range(0,.4)).white().sign(r/2,i-l-.15,.06,o,l,0,a,!1),s.sb.reset(),n.chance(.55)&&r_(s,e,.2,r-.2,i-l-.25,1.2,n.pick(["#c8282a","#1f5aa8","#2a7a3a","#e8e0d0","#d8a020","#3a3a3a","#a0522d"]));let c=re(n.pick(["#fff0dc","#ffe8c0","#ffffff"]));e.light(s,r/2,2.4,.8,c,2.2,8,0,{pool:Math.min(5,r*.45),halo:0,poolI:.55,pz:0,sx:1.3,sz:.8}),e.use(s.mb).mat(A.CONCRETE).hex("#9a9890").box(.3,0,0,r-.3,.12,.6),s.mb.reset()}function Vd(s,t,e,n,i,r,a){let o=Math.max(1,Math.floor((n-e)/1.6));for(let l=0;l<o;l++){let c=e+(n-e)*(l+.5)/o;jn(s,t.wx(c,.45),i,t.wz(c,.45),a,r.range(.8,1.1))}t.use(s.mb).mat(A.WOOD).hex("#3a2818").box(e,i+.7,.4,n,i+.78,.5),s.mb.reset()}var Qd={pencil(s,t,e){let n=s.shells[0],i=$t.forRect(s.fp,s.front);if(n.y1>9&&ws(t,n),Es(t,n,e),Hd(t,s,n,e,e.int(1,4)),wa(t,s,i,e,4),s.lot.corner&&wa(t,s,$t.forRect(s.fp,Wd(s)),e,4),e.chance(.4)&&nf(t,i.wx(.4,1.2),i.wz(.4,1.2),i.yaw),e.chance(.25)&&is(t,i.wx(i.W-.6,.85),i.wz(i.W-.6,.85),i.yaw,e.int(1,2)),e.chance(.5)){let r=Bt.vsign[Math.floor(e.next()*Bt.vsign.length)];i.use(t.sb).mat(0,2.2,0,.2).white().sign(i.W*.75,.1,1,.4,1.3,0,r,!0,!1),t.sb.reset()}if(s.hotel){i.use(t.mb).mat(A.WHITE,3,0,.1).hex(e.pick(["#ff4fd8","#a04fff","#ff6a8a"]));for(let r=6;r<n.y1-1;r+=3.3)t.mb.box(0,r,.02,i.W,r+.12,.12);t.mb.reset()}s.dt==="entertainment"&&e.chance(.4)&&Vd(t,i,.4,Math.min(i.W-.4,4),2.6,e,.15)},hotel(s,t,e){Qd.pencil(s,t,e)},commercial(s,t,e){let n=s.shells[0],i=$t.forRect(s.fp,s.front);if(ws(t,n),Es(t,n,e),wa(t,s,i,e,n.f[s.front].gh||4.2),s.lot.corner&&wa(t,s,$t.forRect(s.fp,Wd(s)),e,4.2),s.dt==="upscale"){i.use(t.mb).mat(A.WHITE,1.4,0,.1).hex(e.pick(["#fff4e0","#e0f0ff","#ffe0c0"]));for(let r=1;r<i.W-.5;r+=e.range(2.5,4))t.mb.box(r-.08,5,0,r+.08,n.y1-.5,.25);t.mb.reset()}Hd(t,s,n,e,e.int(0,3))},dept(s,t,e){let n=s.shells[0],i=$t.forRect(s.fp,s.front);ws(t,n,1.2),Es(t,n,e,.5);let r=Math.floor(i.W/7);for(let a=0;a<r;a++){let o=Bt.billboard[Math.floor(e.next()*Bt.billboard.length)],l=(a+.5)/r*i.W;i.use(t.sb).mat(0,1.4,0,.2).white();let c=Math.min(14,n.y1-9);c>4&&t.sb.sign(l,7,.15,c/1.9,c,0,{u0:o.u0,v0:o.v0,u1:o.u0+(o.u1-o.u0)*.5,v1:o.v1},!1)}t.sb.reset(),wa(t,s,i,e,5.5),i.use(t.mb).mat(A.METAL).hex("#30343a").box(i.W*.3,4.2,0,i.W*.7,4.5,3),t.mb.mat(A.WHITE,2.5,0,0).hex("#fff4e0").box(i.W*.32,4.18,.2,i.W*.68,4.2,2.8,{top:!1,bottom:!0}),t.mb.reset(),i.light(t,i.W/2,4,1.8,fr,3,12,0,{pool:5,halo:0,poolI:.6})},office(s,t,e){let n=s.shells[s.shells.length-1],i=$t.forRect(s.fp,s.front);if(ws(t,n,1.2,"#b8bcc0"),Es(t,n,e,.6),s.company&&n.x1-n.x0>12){let l=Bt.company[Math.floor(e.next()*Bt.company.length)],c=$t.forRect(n,s.front),f=Math.min(c.W-2,14);c.use(t.sb).mat(0,2,0,.2).white().sign(c.W/2,n.y1+1.4,0,f,f/l.aspect,0,l,!1),t.sb.reset(),c.use(t.mb).mat(A.METAL).hex("#3a3c40").box(c.W/2-f/2,n.y1,-.3,c.W/2+f/2,n.y1+1.4,-.1),t.mb.reset()}i.use(t.mb).mat(A.METAL).hex("#4a5058").box(i.W*.35,4.3,0,i.W*.65,4.55,2.5),t.mb.mat(A.WHITE,2.2,0,0).hex("#fff8ec").box(i.W*.37,4.28,.2,i.W*.63,4.3,2.3,{top:!1,bottom:!0}),t.mb.reset(),i.light(t,i.W/2,4.2,1.5,fr,2.6,10,0,{pool:4,halo:0});let r=s.lot,o=$t.forRect(r,s.front).D-i.D;for(let l of[1.5,i.W-1.5])sn(t,i.wx(l,1.6),i.wz(l,1.6),"zelkova",.8)},tower(s,t,e){let n=s.shells[0];ws(t,n,1.1,"#b8bcc0");let i=s.shells[s.shells.length-1];ws(t,i,1.5,"#9aa0a8");let r=s.crown,a=(r.x0+r.x1)/2,o=(r.z0+r.z1)/2,l=t.mb;s.helipad?(l.reset().mat(A.CONCRETE).hex("#5a5e62").cyl(a,i.y1,o,Math.min(r.x1-r.x0,r.z1-r.z0)*.38,Math.min(r.x1-r.x0,r.z1-r.z0)*.38,.15,16,1),l.mat(A.WHITE).hex("#e8e8e8").box(a-2.5,i.y1+.16,o-.4,a+2.5,i.y1+.17,o+.4),l.box(a-2.5,i.y1+.16,o-3,a-1.7,i.y1+.17,o+3),l.box(a+1.7,i.y1+.16,o-3,a+2.5,i.y1+.17,o+3)):(l.reset().mat(A.F_BLANK_DARK).hex("#9aa0a8").box(a-6,i.y1,o-5,a+6,i.y1+6,o+5,{tile:4,topLayer:A.ROOF_CONCRETE}),l.mat(A.METAL).hex("#b0b4b8").cyl(a,i.y1+6,o,.3,.08,18,6,1)),l.reset();let c=$t.forRect(n,s.front);for(let f=2;f<c.W-2;f+=e.range(6,10))sn(t,c.wx(f,2),c.wz(f,2),e.chance(.3)?"cherry":"zelkova",.9);Vn(l,c.wx(c.W/2-4,1.5),c.wz(c.W/2-4,1.5),c.yaw),Vn(l,c.wx(c.W/2+4,1.5),c.wz(c.W/2+4,1.5),c.yaw),c.use(l).mat(A.METAL).hex("#4a5058").box(c.W*.4,5,0,c.W*.6,5.3,3),l.mat(A.WHITE,2.4,0,0).hex("#fff8ec").box(c.W*.42,4.98,.2,c.W*.58,5,2.8,{top:!1,bottom:!0}),l.reset(),c.light(t,c.W/2,4.8,1.5,fr,3,12,0,{pool:5,halo:0}),Es(t,n,e,.3)},apartment(s,t,e){o_(s,t,e)},apaato(s,t,e){l_(s,t,e)},house(s,t,e){c_(s,t,e)},machiya(s,t,e){let n=s.shells[0],i=$t.forRect(s.fp,s.front),r=t.mb;i.use(r).mat(A.ROOF_TILE_GREY).hex("#ffffff"),r.quad(-.1,3.5,0,i.W+.1,3.5,0,i.W+.1,3.1,1,-.1,3.1,1,0,0,i.W/2.5,.4),r.mat(A.WOOD).hex("#3a2818").box(-.1,3,.9,i.W+.1,3.12,1.05),r.reset();let a=Bt.kanban[Math.floor(e.next()*Bt.kanban.length)],o=Math.min(i.W-.6,3.2);i.use(t.sb).mat(0,.9,0,.3).white().sign(i.W/2,3.65,.08,o,o/a.aspect,0,a,!1),t.sb.reset();let l=e.int(1,2);for(let c=0;c<l;c++){let f=l===1?e.chance(.5)?.6:i.W-.6:c?i.W-.6:.6;jn(t,i.wx(f,.6),2.05,i.wz(f,.6),e.range(0,.3),e.range(.9,1.3))}e.chance(.4)&&Yl(r,i.wx(i.W*.3,.5),i.wz(i.W*.3,.5),1.1,e),e.chance(.3)&&Vn(r,i.wx(i.W/2,.6),i.wz(i.W/2,.6),i.yaw),e.chance(.35)&&nf(t,i.wx(i.W-.3,1.1),i.wz(i.W-.3,1.1),i.yaw),i.light(t,i.W/2,2.2,.8,fr,1.6,7,.1,{pool:2.6,halo:0,poolI:.5})},izakaya(s,t,e){let n=s.shells[0],i=$t.forRect(s.fp,s.front);n.y1>7&&ws(t,n,.8),Es(t,n,e,.5),Vd(t,i,.3,i.W-.3,2.55,e,e.range(0,.3));let r=Bt.hsign[Math.floor(e.next()*Bt.hsign.length)],a=Math.min(i.W-.4,4);if(i.use(t.sb).mat(0,2,0,.15).white().sign(i.W/2,3.45,.06,a,a/r.aspect,0,r,!1),t.sb.reset(),e.chance(.5)){let o=Bt.vsign[Math.floor(e.next()*Bt.vsign.length)];i.use(t.sb).mat(0,2.4,0,.1).white().sign(i.W-.5,.1,.9,.35,1.4,0,o,!0,!1),t.sb.reset()}if(e.chance(.4)){i.use(t.mb).mat(A.PAINT).hex(e.pick(["#d8262e","#f2c21a","#1d5fbf"]));for(let o=0;o<e.int(1,4);o++)t.mb.box(.3,o*.32,.3,.75,o*.32+.3,.65);t.mb.reset()}i.light(t,i.W/2,2.4,.8,re("#ffb070"),1.8,7,.1,{pool:2.8,halo:0,poolI:.55})},konbini(s,t,e){h_(s,t,e)},warehouse(s,t,e){let n=s.shells[0],i=$t.forRect(s.fp,s.front),r=t.mb;for(let a=4;a<i.W-2;a+=12)i.use(r).mat(A.WHITE,3,0,.1).hex("#ffcf80").box(a-.3,6.2,0,a+.3,6.5,.5),r.reset(),i.light(t,a,6,1,re("#ffb060"),2.4,14,.1,{pool:5,halo:.5});if(s.containers){let a=s.lot,o=$t.forRect(a,s.front),l=["#b83a2a","#2a5a9a","#3a8a4a","#d8a020","#7a3a7a","#5a6a7a","#c86a2a"];if(o.D-i.D>6)for(let f=0;f<Math.floor((o.W-4)/3);f++){if(e.chance(.3))continue;let h=e.int(1,3);for(let u=0;u<h;u++){o.use(r).mat(A.CORRUGATED).hex(e.pick(l));let d=2+f*3,p=-2;r.box(d,u*2.6,p-6.1,d+2.45,u*2.6+2.6,p,{tile:3}),o.box(t,d,u*2.6,p-6.1,d+2.45,u*2.6+2.6,p,2)}}r.reset()}},parking(s,t,e){f_(s,t,e)},garden(s,t,e){let n=s.fp;t.mb.reset().mat(A.GRASS,0,1).hex("#ffffff").flat(n.x0,n.z0,n.x1,n.z1,.05,4);let r=Math.max(1,Math.floor((n.x1-n.x0)*(n.z1-n.z0)/40));for(let a=0;a<r;a++){let o=e.range(n.x0+1,n.x1-1),l=e.range(n.z0+1,n.z1-1);e.chance(.5)?sn(t,o,l,e.pick(["zelkova","cherry","maple","pine"]),e.range(.6,.9)):sn(t,o,l,"bush",e.range(.8,1.4))}a_(t,n,"#6a6e72")},shrine(s,t,e){d_(s,t,e)}};function Wd(s){let t=s.lot.touch;for(let e of["e","w","n","s"])if(t[e]&&e!==s.front&&e!==Yd[s.front])return e;return s.front}function a_(s,t,e){let n=s.mb;n.reset().mat(A.METAL).hex(e);let i=1.1;n.box(t.x0,i-.06,t.z0,t.x1,i,t.z0+.05).box(t.x0,i-.06,t.z1-.05,t.x1,i,t.z1),n.box(t.x0,i-.06,t.z0,t.x0+.05,i,t.z1).box(t.x1-.05,i-.06,t.z0,t.x1,i,t.z1);for(let r=t.x0;r<=t.x1;r+=2)n.box(r-.03,0,t.z0,r+.03,i,t.z0+.05),n.box(r-.03,0,t.z1-.05,r+.03,i,t.z1);for(let r=t.z0;r<=t.z1;r+=2)n.box(t.x0,0,r-.03,t.x0+.05,i,r+.03),n.box(t.x1-.05,0,r-.03,t.x1,i,r+.03);n.mat(A.GRATING).hex("#8a8e92"),n.box(t.x0,.1,t.z0,t.x1,i-.06,t.z0+.02,{top:!1}),n.reset()}function o_(s,t,e){let n=$t.forRect(s.fp,s.front),i=n.W,r=n.D,a=t.mb,o=s.fh,l=s.floors,c=l*o,{corr:f,bal:h}=s.local,u=s.stairW,d=s.corrFront,p=s.tint,x=d?-f:-r,g=d?0:-r+f,m=d?0:-r,_=d?-.18:-r,v=d?0:-r+.18;for(let B=1;B<=l;B++){let C=B*o,G=B===l;n.use(a).mat(A.CONCRETE).hex(p);let q=G&&u?i-u:i;if(a.box(0,C-.22,x,i,C,g,{tile:3}),n.box(t,0,C-.22,x,i,C,g),a.mat(A.CONCRETE).hex(p).box(0,C,_,i,C+1.1,v,{tile:3}),n.box(t,0,C,_,i,C+1.1,v),a.box(0,C,x,.18,C+1.1,g),n.box(t,0,C,x,.18,C+1.1,g),u||(a.box(i-.18,C,x,i,C+1.1,g),n.box(t,i-.18,C,x,i,C+1.1,g)),!G)for(let k=3;k<q-1;k+=6)n.use(a).mat(A.WHITE,2.2,0,.05+e.next()*.1).hex("#fff6e0").box(k-.2,C+o-.3,(x+g)/2-.1,k+.2,C+o-.22,(x+g)/2+.1),n.light(t,k,C+o-.4,(x+g)/2,re("#fff0d0"),.9,5,.08,{pool:1.6,groundY:C+.02,halo:.3,haloI:.4})}for(let B=3;B<i-1;B+=6)n.use(a).mat(A.WHITE,2.2,0,.1).hex("#fff6e0").box(B-.2,o-.5,(x+g)/2-.1,B+.2,o-.42,(x+g)/2+.1),n.light(t,B,o-.6,(x+g)/2,re("#fff0d0"),1,5,.1,{pool:1.8,halo:.3,haloI:.4});if(u&&d){let B=i-u,C=i-u/2,G=i,q=-f,k=-f-2.4,Y=k-1.2;for(let X=0;X<l;X++){let tt=X*o,nt=tt+o/2,yt=tt+o;n.use(a).mat(A.CONCRETE).hex("#bdb9b0"),Xd(a,B,C,q,k,tt,nt),n.ramp(t,B,k,C,q,tt,nt,"-z",1),a.box(B,nt-.2,Y,G,nt,k,{tile:3}),n.box(t,B,nt-.2,Y,G,nt,k),Xd(a,C,G,k,q,nt,yt),n.ramp(t,C,k,G,q,nt,yt,"+z",1),a.mat(A.CONCRETE).hex(p).box(C-.06,tt,k,C+.06,yt,q),n.box(t,C-.06,Math.max(tt,nt-1.6),k,C+.06,yt,q),n.use(a).mat(A.WHITE,2,0,.05).hex("#fff8e8").box(G-.25,nt+2,Y+.3,G-.1,nt+2.15,Y+.6),n.light(t,G-.6,nt+1.9,Y+.6,re("#fff4e0"),.8,4,.06,{pool:1.3,groundY:nt+.02,halo:.25})}n.use(a).mat(A.CONCRETE).hex(p),a.box(G-.15,0,Y,G,c+1.1,q,{tile:3}),n.box(t,G-.15,0,Y,G,c+1.1,q),n.use(a).mat(A.METAL).hex("#8a9096"),rf(a,t,n,B,Y,B,q,c,1.1),rf(a,t,n,B,Y,G,Y,c,1.1),rf(a,t,n,B,q,C,q,c,1.1)}let y=s.shells[0],S={x0:s.fp.x0,z0:s.fp.z0,x1:s.fp.x1,z1:s.fp.z1,y1:c};n.use(a).mat(A.ROOF_CONCRETE).hex("#ffffff"),d&&(a.box(0,c-.22,-f,u?i-u:i,c,0,{tile:6}),n.box(t,0,c-.22,-f,u?i-u:i,c,0),u&&(a.box(i-u,c-.22,-f,i,c,0,{tile:6}),n.box(t,i-u,c-.22,-f,i,c,0))),n.use(a).mat(A.CONCRETE).hex(p),a.box(0,c,-.2,i,c+1.1,0).box(0,c,-r,i,c+1.1,-r+.2),a.box(0,c,-r,.2,c+1.1,0).box(i-.2,c,-r,i,c+1.1,0),n.box(t,0,c,-.2,i,c+1.1,0),n.box(t,0,c,-r,i,c+1.1,-r+.2),n.box(t,0,c,-r,.2,c+1.1,0),n.box(t,i-.2,c,-r,i,c+1.1,0),Es(t,{x0:s.fp.x0+1,z0:s.fp.z0+1,x1:s.fp.x1-1,z1:s.fp.z1-1,y1:c},e,.5);let w=d?-r:-h,M=d?-r+h:0,b=Math.max(1,Math.round((u&&d?i-u:i)/5.5)),L=(u&&d?i-u:i)/b,R=d?-r:0;for(let B=1;B<l;B++){let C=B*o;n.use(a).mat(A.CONCRETE).hex(p),a.box(0,C-.2,w,i,C,M,{tile:3}),n.box(t,0,C-.2,w,i,C,M);let G=e.chance(.6),q=d?-r:-.12,k=d?-r+.12:0;G?a.mat(A.CONCRETE).hex(p).box(0,C,q,i,C+1.05,k,{tile:3}):(a.mat(A.WHITE_GLOSS,0,Hn).hex("#8aa0b0").box(0,C+.1,q,i,C+1,k),a.mat(A.METAL).hex("#d8dcdf").box(0,C+1,q-.02,i,C+1.08,k+.02)),n.box(t,0,C,q,i,C+1.05,k);for(let Y=0;Y<=b;Y++){let X=Y*L;a.mat(A.CONCRETE).hex("#d8d4cc").box(X-.05,C,w,X+.05,C+o-.2,M)}for(let Y=0;Y<b;Y++){let X=Y*L;e.chance(.7)&&dr(a,n.wx(X+.6,d?-r+.85:-.4),C,n.wz(X+.6,d?-r+.85:-.4),n.yaw+(d?Rn:0)),e.chance(.45)&&t0(a,n,X+1.4,X+L-.6,C+1.9,d?-r+.6:-.55,e),e.chance(.3)&&Yl(a,n.wx(X+L-.6,d?-r+.5:-.45),n.wz(X+L-.6,d?-r+.5:-.45),.8,e)}}a.reset();let I=e.int(2,6),N=.9;for(let B=0;B<I;B++)bs(a,n.wx(1+B*.7,N),n.wz(1+B*.7,N),n.yaw+Rn/2+e.range(-.1,.1),e.pick(["#c0c4c8","#2a2a2a","#c83030","#3050a0","#e8e8e0"]));e.chance(.4)&&is(t,n.wx(i-.8,.85),n.wz(i-.8,.85),n.yaw,1)}function Xd(s,t,e,n,i,r,a){let o=Math.max(3,Math.round(Math.abs(a-r)/.18));for(let l=0;l<o;l++){let c=l/o,f=(l+1)/o,h=n+(i-n)*c,u=n+(i-n)*f,d=r+(a-r)*f;s.box(t,d-.2,Math.min(h,u),e,d,Math.max(h,u),{tile:2})}}function rf(s,t,e,n,i,r,a,o,l){let c=Math.hypot(r-n,a-i),f=Math.max(1,Math.round(c/1.2));for(let h=0;h<=f;h++){let u=h/f,d=n+(r-n)*u,p=i+(a-i)*u;s.box(d-.03,o,p-.03,d+.03,o+l,p+.03)}s.beam(n,o+l,i,r,o+l,a,.06,.06),s.beam(n,o+l*.5,i,r,o+l*.5,a,.04,.04),e.box(t,Math.min(n,r)-.05,o,Math.min(i,a)-.05,Math.max(n,r)+.05,o+l,Math.max(i,a)+.05)}function t0(s,t,e,n,i,r,a){t.use(s).mat(A.METAL).hex("#c8ccce").beam(e,i,r,n,i,r,.03,.03);let o=["#ffffff","#e8e0d0","#7a9ac8","#d86a6a","#f0d070","#5a5a5a","#9ac89a","#f4b8c8"];for(let l=e+.2;l<n-.2;l+=a.range(.35,.7)){let c=a.range(.25,.5),f=a.range(.4,.8);s.mat(A.WHITE,0,ui).hex(a.pick(o)).box(l,i-f,r-.01,l+c,i-.02,r+.01)}}function l_(s,t,e){let n=$t.forRect(s.fp,s.front),i=n.W,r=t.mb,a=s.fh,o=1.3,l=e.pick(["#7a5a40","#5a6a7a","#8a8f94","#6a4a3a","#4a5a4a"]);n.use(r).mat(A.METAL).hex(l),r.box(0,a-.18,-o,i,a,0,{tile:2}),n.box(t,0,a-.18,-o,i,a,0,1);for(let x=.1;x<=i;x+=Math.max(2.5,i/4))r.box(x-.06,0,-.12,x+.06,a,0);let c=i-1.1;r.mat(A.METAL).hex(l);for(let x=0;x<c;x+=.15)r.box(x,a,-.06,x+.03,a+1,-.02);r.box(0,a+.95,-.1,c,a+1.05,0),n.box(t,0,a,-.12,c,a+1.05,0,1),r.box(0,a,-o,.08,a+1.05,0),n.box(t,0,a,-o,.08,a+1.05,0,1);let f=i-1.1-4.6,h=i-1.1,u=.05,d=1.05,p=15;for(let x=0;x<p;x++){let g=f+(h-f)*x/p,m=f+(h-f)*(x+1)/p,_=a*(x+1)/p;r.box(g,_-.06,u,m,_,d,{tile:2})}n.ramp(t,f,u,h,d,0,a,"+x",1),r.beam(f,.05,d,h,a,d,.06,.25),r.beam(f,.95,d,h,a+.95,d,.05,.05),n.box(t,f,0,d-.05,h,a+1,d+.08,1),r.box(i-1.1,a-.18,0,i,a,d,{tile:2}),n.box(t,i-1.1,a-.18,0,i,a,d,1),r.box(i-.06,a,-o,i,a+1.05,d),n.box(t,i-.06,a,-o,i,a+1.05,d,1),r.box(i-1.1,a,d-.05,i,a+1.05,d),n.box(t,i-1.1,a,d-.05,i,a+1.05,d,1),r.mat(A.ROOF_METAL).hex("#ffffff").box(-.3,a*2,-o-.2,i+.3,a*2+.12,.4,{tile:3});for(let x=1.5;x<i-1;x+=3.5)n.use(r).mat(A.WHITE,2,0,.05+e.next()*.15).hex("#fff2d0").box(x-.12,a*2-.25,-.8,x+.12,a*2-.1,-.6),n.light(t,x,a*2-.4,-.7,re("#ffe8c0"),.8,5,.1,{pool:1.5,groundY:a+.02,halo:.3}),n.use(r).mat(A.WHITE,2,0,.05+e.next()*.15).hex("#fff2d0").box(x-.12,a-.45,-.8,x+.12,a-.3,-.6),n.light(t,x,a-.5,-.7,re("#ffe8c0"),.8,5,.1,{pool:1.5,halo:.3});r.reset(),n.use(r).mat(A.METAL).hex("#b8b8b0").box(.3,.8,-.3,1.5,1.4,-.05),r.reset();for(let x=0;x<e.int(1,3);x++)bs(r,n.wx(2+x*.7,.6),n.wz(2+x*.7,.6),n.yaw+Rn/2,e.pick(["#c0c4c8","#2a2a2a","#c83030","#e8e8e0"]));for(let x=0;x<3;x++)dr(r,n.wx(1+x*3,-n.D-.05),x%2?a:0,n.wz(1+x*3,-n.D-.05),n.yaw+Rn)}function c_(s,t,e){let n=s.shells[0],i=$t.forRect(s.fp,s.front),r=t.mb,a=s.lot,o=$t.forRect(a,s.front),l=s.wallRect,c=e.range(.9,1.5),f={a:e.range(.25,.55),w:1.6};r.reset().mat(A.BLOCKWALL).hex("#ffffff");let h=[],u=$t.forRect(l,s.front),d=u.W*f.a,p=d+f.w;h.push([0,0,d,0],[p+(e.chance(.4)?2.6:0),0,u.W,0],[0,0,0,-u.D],[u.W,0,u.W,-u.D],[0,-u.D,u.W,-u.D]);for(let[g,m,_,v]of h){if(Math.abs(_-g)+Math.abs(v-m)<.2)continue;let y=Math.min(g,_)-(g===_?.08:0),S=Math.max(g,_)+(g===_?.08:0),w=Math.min(m,v)-(m===v?.08:0),M=Math.max(m,v)+(m===v?.08:0);u.use(r).box(y,0,w,S,c,M,{tile:1.6}),u.box(t,y,0,w,S,c,M)}if(u.use(r).mat(A.CONCRETE).hex("#9a968e").box(d-.3,0,-.15,d,c+.2,.15),r.box(p,0,-.15,p+.3,c+.2,.15),r.mat(A.WHITE,1.6,0,.02+e.next()*.1).hex("#fff0d0").box(d-.25,c+.2,-.1,d-.05,c+.4,.1),r.reset(),u.light(t,d-.15,c+.3,.3,re("#ffe0b0"),.7,4,.05,{pool:1.4,halo:.25}),i.use(r).mat(A.PAINT).hex("#5a5048").box(i.W*.3,2.3,0,i.W*.3+1.6,2.4,.8),r.mat(A.WOOD).hex(e.pick(["#6a4a32","#3a3a3a","#8a6a4a","#5a3a2a"])).box(i.W*.3+.3,0,-.02,i.W*.3+1.3,2.1,.02),r.mat(A.WHITE,1.8,0,.05+e.next()*.2).hex("#fff0d0").box(i.W*.3+1.4,1.8,0,i.W*.3+1.55,2,.12),r.reset(),i.light(t,i.W*.3+1,2,.6,re("#ffd8a0"),.8,4.5,.1,{pool:1.6,halo:.3}),e.chance(.6)){let g=e.range(0,i.W*.3),m=Math.min(i.W,g+e.range(2.5,4.5));i.use(r).mat(A.METAL).hex("#b8bcc0").box(g,2.8,0,m,2.9,.9);for(let _=g;_<=m;_+=.12)r.box(_,2.9,.85,_+.02,3.8,.88);r.box(g,3.75,.82,m,3.82,.9),r.reset(),e.chance(.6)&&t0(r,i,g+.2,m-.2,4.5,.55,e),r.reset()}let x=o.D-i.D;e.chance(.6)&&sn(t,u.wx(.9,-u.D+1),u.wz(.9,-u.D+1),e.pick(["pine","maple","zelkova","cherry"]),.6);for(let g=0;g<e.int(1,4);g++)Yl(r,u.wx(p+.4+g*.5,-.4),u.wz(p+.4+g*.5,-.4),e.range(.6,1),e);dr(r,i.wx(i.W+.02,-1.5),0,i.wz(i.W+.02,-1.5),i.yaw+Rn/2),e.chance(.35)&&bs(r,u.wx(d+.8,-.8),u.wz(d+.8,-.8),i.yaw+Rn/2,e.pick(["#c0c4c8","#2a2a2a","#c83030","#3a6ab0"]))}function h_(s,t,e){let n=$t.forRect(s.fp,s.front),i=t.mb,r=s.konbini,a=$n["konbini_"+r.name];n.use(t.sb).mat(0,1.6,Mn,0).white(),t.sb.sign(n.W/2,3.6,.06,n.W,.9,0,a,!1),t.sb.reset(),n.use(i).mat(A.PAINT).hex("#f4f4f4").box(-.1,4.5,-.3,n.W+.1,4.8,.3),i.box(0,3.3,0,n.W,3.5,1.4),i.mat(A.WHITE,2.6,Mn).hex("#ffffff").box(.3,3.28,.3,n.W-.3,3.3,1.2,{top:!1,bottom:!0}),i.reset(),n.light(t,n.W/2,3,1,re("#f4f8ff"),4,14,0,{always:!0,pool:Math.min(9,n.W*.6),halo:0,poolI:.9,sx:1.4,sz:.9,pz:0}),ql(i,n.wx(n.W-1.6,.6),n.wz(n.W-1.6,.6),n.yaw);for(let f=0;f<e.int(2,6);f++)bs(i,n.wx(.8+f*.7,2.2),n.wz(.8+f*.7,2.2),n.yaw+Rn/2,e.pick(["#c0c4c8","#2a2a2a","#c83030","#3050a0","#e8e8e0"]));let o=$t.forRect(s.lot,s.front),l=o.D-n.D-.3;if(l>5){o.use(i).mat(A.WHITE).hex("#e8e8e8");for(let f=1;f<o.W-1;f+=2.6)i.box(f,.02,-l+.5,f+.12,.03,-.5);i.reset()}let c=e.chance(.5)?.4:o.W-.4;o.use(i).mat(A.METAL).hex("#d8d8d8").cyl(c,0,-.4,.12,.12,6.5,6,1),i.mat(A.PAINT).hex(r.stripes[0]).box(c-.9,6,-.55,c+.9,7.6,-.25),i.reset(),o.use(t.sb).mat(0,1.8,Mn,0).white(),t.sb.sign(c,6.1,-.24,1.7,1.4,0,{u0:a.u0,v0:a.v0+(a.v1-a.v0)*.45,u1:a.u0+(a.u1-a.u0)*.34,v1:a.v1},!1),t.sb.sign(c,6.1,-.56,1.7,1.4,Rn,{u0:a.u0,v0:a.v0+(a.v1-a.v0)*.45,u1:a.u0+(a.u1-a.u0)*.34,v1:a.v1},!1),t.sb.reset(),t.box(s.fp.x0,0,s.fp.z0,s.fp.x1,4.8,s.fp.z1)}function f_(s,t,e){let n=s.fp,i=t.mb;i.reset().mat(A.ASPHALT_LIGHT,0,1).hex("#ffffff").flat(n.x0,n.z0,n.x1,n.z1,.04,8);let r=$t.forRect(n,s.front);i.mat(A.WHITE).hex("#e8e8e8");let a=Math.max(1,Math.floor((r.W-1)/2.6));for(let l=0;l<=a;l++){let c=.5+l*2.6;r.use(i).box(c-.06,.045,-r.D+.5,c+.06,.05,-r.D+5.5)}for(let l=0;l<a;l++){if(e.chance(.4))continue;let c=.5+l*2.6+1.3;u_(t,r,c,-r.D+3,e),r.use(i).mat(A.METAL).hex("#606468").box(c-.4,.04,-r.D+2.6,c+.4,.12,-r.D+3.2)}i.reset();let o=Bt.coinparking[0];r.use(i).mat(A.METAL).hex("#cfd2d4").cyl(.4,0,-.3,.06,.06,3.2,6,1),i.reset(),r.use(t.sb).mat(0,2.2,Mn,0).white().sign(.4,2.6,-.24,1.6,.8,0,o,!0,!1),t.sb.reset(),r.use(i).mat(A.PAINT).hex("#e8c020").box(r.W-1.2,0,-.6,r.W-.6,1.5,-.2),i.mat(A.WHITE,1.6,Mn).hex("#e0f0ff").box(r.W-1.15,1,-.21,r.W-.65,1.35,-.19),i.reset(),r.light(t,r.W/2,4,-r.D/2,re("#e8f0ff"),1.4,12,.1,{pool:Math.min(r.W,r.D)*.45,halo:0})}function u_(s,t,e,n,i){let r=s.mb,a=i.pick(["#f2f2f2","#1a1a1a","#9aa0a6","#c8c8c8","#2a3a5a","#8a1a1a","#e8e0d0","#3a5a3a"]);t.use(r).mat(A.PAINT,0,Hn).hex(a),r.box(e-.85,.3,n-2.2,e+.85,.95,n+2.2),r.box(e-.78,.95,n-1.2,e+.78,1.45,n+1),r.mat(A.WHITE_GLOSS,0,Hn).hex("#1e2830").box(e-.8,1,n-1.1,e+.8,1.4,n+.9,{top:!1}),r.mat(A.WHITE).hex("#151515");for(let[l,c]of[[-.8,-1.4],[.8,-1.4],[-.8,1.4],[.8,1.4]])r.box(e+l-.12,0,n+c-.33,e+l+.12,.62,n+c+.33);r.reset();let o=t.rect(e-.9,n-2.25,e+.9,n+2.25);s.box(o.x0,0,o.z0,o.x1,1.45,o.z1)}function d_(s,t,e){let n=s.fp,i=t.mb,r=$t.forRect(n,s.front);i.reset().mat(A.GRAVEL,0,1).hex("#ffffff").flat(n.x0,n.z0,n.x1,n.z1,.04,3),r.use(i).mat(A.STONE_PATH).hex("#ffffff").box(r.W/2-.7,0,-r.D+2,r.W/2+.7,.08,0),Ea(t,r.wx(r.W/2,-1),r.wz(r.W/2,-1),r.yaw,Math.min(3.2,r.W*.5),3.4);let a=Math.min(3.6,r.W-1.5),o=Math.min(3.2,r.D-4);if(o>1.5){r.use(i).mat(A.WOOD).hex("#8a5a3a").box(r.W/2-a/2,.6,-r.D+.8,r.W/2+a/2,2.4,-r.D+.8+o),i.mat(A.STONE_PATH).hex("#c8c0b0").box(r.W/2-a/2-.2,0,-r.D+.6,r.W/2+a/2+.2,.6,-r.D+1+o),i.mat(A.ROOF_TILE_GREEN).hex("#ffffff").gableRoof(r.W/2-a/2,-r.D+.8,r.W/2+a/2,-r.D+.8+o,2.4,1.3,!0,.5,2),i.reset(),r.box(t,r.W/2-a/2-.2,0,-r.D+.6,r.W/2+a/2+.2,3.5,-r.D+1+o);for(let l of[-1,1])Ts(t,r.wx(r.W/2+l*(a/2+.6),-r.D+o+1.6),r.wz(r.W/2+l*(a/2+.6),-r.D+o+1.6),.7)}sn(t,r.wx(.8,-r.D+1),r.wz(.8,-r.D+1),"pine",.8),r.W>6&&sn(t,r.wx(r.W-.8,-r.D+1.2),r.wz(r.W-.8,-r.D+1.2),"cherry",.8)}function Ea(s,t,e,n,i=4,r=4.2,a="#d8401e"){let o=s.mb;o.at(t,0,e,n).mat(A.PAINT).hex(a);let l=i*.06+.12;o.cyl(-i/2,0,0,l,l*.9,r,8,0),o.cyl(i/2,0,0,l,l*.9,r,8,0),o.box(-i/2-.3,r*.78,-l*.6,i/2+.3,r*.78+.25,l*.6),o.hex("#1a1a1a").box(-i/2-.7,r,-l,i/2+.7,r+.32,l),o.quad(-i/2-.9,r+.32,-l,i/2+.9,r+.32,-l,i/2+.9,r+.32,l,-i/2-.9,r+.32,l),o.hex("#111").cyl(-i/2,0,0,l*1.1,l*1.1,.4,8,1),o.cyl(i/2,0,0,l*1.1,l*1.1,.4,8,1),o.reset();let c=Math.cos(n),f=Math.sin(n);for(let h of[-i/2,i/2]){let u=t+h*c,d=e-h*f;s.box(u-l,0,d-l,u+l,r,d+l)}}function Ts(s,t,e,n=1,i=.2){let r=s.mb;r.at(t,0,e,0).mat(A.CONCRETE).hex("#9a968c"),r.box(-.35*n,0,-.35*n,.35*n,.25*n,.35*n),r.cyl(0,.25*n,0,.14*n,.12*n,.9*n,6,0),r.box(-.32*n,1.15*n,-.32*n,.32*n,1.25*n,.32*n),r.mat(A.SHOJI,2,0,i).hex("#fff0d0").box(-.22*n,1.25*n,-.22*n,.22*n,1.6*n,.22*n),r.mat(A.CONCRETE).hex("#8a867c"),r.hipRoof(-.32*n,-.32*n,.32*n,.32*n,1.6*n,.35*n,.12*n,1),r.reset(),s.light(t,1.4*n,e,re("#ffc880"),.7*n,4,i,{pool:1.4*n,halo:.35}),s.box(t-.36*n,0,e-.36*n,t+.36*n,1.9*n,e+.36*n)}var mn=[-1190,-890,-600,-320,-40,250,560,830,975],Sn=[-1190,-905,-620,-340,-60,220,500,790,1e3,1190],Ta=[14,24,24,24,24,24,24,24,16],pr=[14,24,24,24,24,24,24,24,24,14],p_={arterial:24,street:9,lane:5.5,alley:3.6},ie={xw:-627,xe:587,zn:-932,zs:527,R:95,y:9,half:7},ge={half:9,water:-2.3,bed:-3.6,promenade:6},e0={x:-600,z:220};function i0(s=1337){let t=new Le(s),e={seed:s,roads:[],blocks:[],lots:[],buildings:[],specials:[],bridges:[],nodes:[],edges:[],stations:[],plazas:[],rail:null,river:null},n=Ul.map(d=>({...d,P:fi[d.type]}));e.districts=n;let i=(d,p)=>{let x=null,g=1/0,m=d+(Hh(d*.004,p*.004,11)-.5)*160,_=p+(Hh(d*.004,p*.004,23)-.5)*160;for(let v of n){let y=(m-v.x)**2+(_-v.z)**2;y<g&&(g=y,x=v)}return x};e.districtAt=i;let r=[{kind:"yoyogi",x0:mn[0],x1:mn[1],z0:Sn[3],z1:Sn[5]},{kind:"shiba",x0:mn[5],x1:mn[6],z0:Sn[6],z1:Sn[7]},{kind:"asakusa",x0:mn[6],x1:mn[7],z0:Sn[0],z1:Sn[1]}],a=0,o=(d,p,x,g,m,_,v={})=>{let y={id:a++,axis:d,c:p,a0:x,a1:g,w:m,kind:_,...v};return d==="x"?(y.x0=x,y.x1=g,y.z0=p-m/2,y.z1=p+m/2):(y.z0=x,y.z1=g,y.x0=p-m/2,y.x1=p+m/2),e.roads.push(y),y};Sn.forEach((d,p)=>{let x=pr[p];d===Sn[4]?o("x",d,mn[1],mn[mn.length-1],x,"arterial",{art:!0}):o("x",d,mn[0],mn[mn.length-1],x,"arterial",{art:!0})}),mn.forEach((d,p)=>{o("z",d,Sn[0],Sn[Sn.length-1],Ta[p],"arterial",{art:!0})});let l=(d,p)=>e.roads.find(x=>x.axis===d&&Math.abs(x.c-p)<.1),c=[[-1215,650],[-1050,640],[-900,680],[-760,700],[-620,690],[-480,722],[-360,702],[-250,738],[-170,760],[-118,820],[-60,858],[80,878],[240,902],[420,890],[600,922],[760,952],[900,942],[1030,960]],f=[];for(let d=0;d<c.length-1;d++){let p=c[Math.max(0,d-1)],x=c[d],g=c[d+1],m=c[Math.min(c.length-1,d+2)],_=Math.hypot(g[0]-x[0],g[1]-x[1]),v=Math.max(2,Math.ceil(_/6));for(let y=0;y<v;y++){let S=y/v,w=S*S,M=w*S,b=(L,R,I,N)=>.5*(2*R+(-L+I)*S+(2*L-5*R+4*I-N)*w+(-L+3*R-3*I+N)*M);f.push([b(p[0],x[0],g[0],m[0]),b(p[1],x[1],g[1],m[1])])}}f.push(c[c.length-1]),e.river={pts:f,...ge},__(e),e.rail=v_();for(let d of _a){let p=M_(e.rail,d),x=y_(e.rail,p);e.stations.push({...d,s:p,x:x.x,z:x.z,dirx:x.dx,dirz:x.dz,len:150})}let h=[];for(let d=0;d<mn.length-1;d++)for(let p=0;p<Sn.length-1;p++){let x=mn[d]+Ta[d]/2,g=mn[d+1]-Ta[d+1]/2,m=Sn[p]+pr[p]/2,_=Sn[p+1]-pr[p+1]/2;h.push({x0:x,x1:g,z0:m,z1:_,i:d,j:p})}let u=d=>({kind:"arterial",w:d});for(let d of h){let p=(d.x0+d.x1)/2,x=(d.z0+d.z1)/2,g=r.find(_=>p>_.x0&&p<_.x1&&x>_.z0&&x<_.z1),m={n:u(pr[d.j]),s:u(pr[d.j+1]),w:u(Ta[d.i]),e:u(Ta[d.i+1])};if(g&&g.kind==="yoyogi"){if(d.j===3){let _=Jl(e,{x0:d.x0,x1:d.x1,z0:d.z0,z1:Sn[5]-pr[5]/2},i(p,x+140),m,t);_.type="park",_.special="yoyogi",_.sw={n:4,s:4,e:4,w:4},e.specials.push({kind:"yoyogi",block:_})}continue}if(g){let _=Jl(e,d,i(p,x),m,t);_.type=g.kind==="asakusa"?"temple":"park",_.special=g.kind,_.sw={n:4,s:4,e:4,w:4},e.specials.push({kind:g.kind,block:_});continue}Aa(e,d,m,0,t,i,o)}for(let d of e.blocks)d.type==="urban"&&g_(e,d,t);x_(e);for(let d of e.lots){let p=Zd(d,e,new Le(m_(d.x0,d.z0,s)));p&&(d.b=p,p.lot=d,e.buildings.push(p))}return S_(e),b_(e),w_(e),e}function m_(s,t,e){return Math.floor(Tn(Math.round(s*10),Math.round(t*10),e)*2147483647)}function Jl(s,t,e,n,i){let r=e.type==="park"?fi.residential:e.P,a=l=>l.kind==="arterial"?Math.max(4,r.sidewalk+1):l.kind==="street"?r.sidewalk:0,o={id:s.blocks.length,x0:t.x0,x1:t.x1,z0:t.z0,z1:t.z1,d:e,dtype:e.type==="park"?"residential":e.type,edges:n,sw:{n:a(n.n),s:a(n.s),e:a(n.e),w:a(n.w)},type:"urban",lots:[],seed:Math.floor(i.next()*1e9)};return s.blocks.push(o),o}function Aa(s,t,e,n,i,r,a){let o=(t.x0+t.x1)/2,l=(t.z0+t.z1)/2,c=r(o,l),f=c.type==="park"?"residential":c.type,h=fi[f],u=t.x1-t.x0,d=t.z1-t.z0,p=h.block[1],x=h.block[0];if(u<=p&&d<=p||n>9||u<x*2+6&&d<x*2+6){let M=Jl(s,t,c,e,i);(f==="residential"||f==="mixed")&&u*d<4200&&i.chance(.07)&&(M.type="pocketpark");return}let g=u/p>d/p||u>d*1.1?!0:d>u*1.1?!1:i.chance(.5),m=g?u:d,_;m>220&&n<2?_="street":f==="entertainment"||f==="oldtown"?_=i.chance(.3)?"alley":"lane":f==="residential"?_=i.chance(.15)?"alley":"lane":f==="neon"?_=i.chance(.55)?"street":i.chance(.5)?"lane":"alley":_=h.street,_==="alley"&&m<x*2&&(_="lane");let v=p_[_],y=Math.max(x,m*.32),S=Math.min(m-x-v,m*.68-v);if(S<=y){Jl(s,t,c,e,i);return}let w=i.range(y,S);if(g){let M=t.x0+w,b=M+v,L=(M+b)/2;a("z",L,t.z0-e.n.w/2,t.z1+e.s.w/2,v,_);let R={kind:_,w:v};Aa(s,{x0:t.x0,x1:M,z0:t.z0,z1:t.z1},{...e,e:R},n+1,i,r,a),Aa(s,{x0:b,x1:t.x1,z0:t.z0,z1:t.z1},{...e,w:R},n+1,i,r,a)}else{let M=t.z0+w,b=M+v,L=(M+b)/2;a("x",L,t.x0-e.w.w/2,t.x1+e.e.w/2,v,_);let R={kind:_,w:v};Aa(s,{x0:t.x0,x1:t.x1,z0:t.z0,z1:M},{...e,s:R},n+1,i,r,a),Aa(s,{x0:t.x0,x1:t.x1,z0:b,z1:t.z1},{...e,n:R},n+1,i,r,a)}}function g_(s,t,e){let n=fi[t.dtype],i={x0:t.x0+t.sw.w,x1:t.x1-t.sw.e,z0:t.z0+t.sw.n,z1:t.z1-t.sw.s};if(t.inner=i,t.type==="pocketpark")return;let r=n.lot[1],a=n.lot[0],o=t.dtype==="towers"||t.dtype==="harbor"?70:t.dtype==="office"||t.dtype==="upscale"?32:22,l=[i],c=[],f=0;for(;l.length&&f++<4e3;){let u=l.pop(),d=u.x1-u.x0,p=u.z1-u.z0,x=Math.min(d,p),g=Math.max(d,p);if(x<=o&&g<=r*1.3||d<=r&&p<=r||x<a*1.6){c.push(u);continue}let m;d>r*1.3&&p<=o*2.2?m=!0:p>r*1.3&&d<=o*2.2?m=!1:m=d>p;let _=m?d:p,v;(m?p:d)>o*2.2&&e.chance(0)&&(v=_/2),_>o*2.4&&!(m?d<=r*1.3:p<=r*1.3)&&Math.min(d,p)>o*2?v=e.chance(.5)?e.range(o*.7,o):_-e.range(o*.7,o):v=_*e.range(.38,.62),v=xe(v,a*.8,_-a*.8),m?l.push({x0:u.x0,x1:u.x0+v,z0:u.z0,z1:u.z1},{x0:u.x0+v,x1:u.x1,z0:u.z0,z1:u.z1}):l.push({x0:u.x0,x1:u.x1,z0:u.z0,z1:u.z0+v},{x0:u.x0,x1:u.x1,z0:u.z0+v,z1:u.z1})}let h={arterial:4,street:3,lane:2,alley:1};for(let u of c){let d={n:Math.abs(u.z0-i.z0)<.01,s:Math.abs(u.z1-i.z1)<.01,w:Math.abs(u.x0-i.x0)<.01,e:Math.abs(u.x1-i.x1)<.01},p=null,x=-1;for(let v of["n","s","e","w"]){if(!d[v])continue;let y=h[t.edges[v].kind]+e.next()*.5;y>x&&(x=y,p=v)}let g=!p;if(!p){let v=u.z0-i.z0,y=i.z1-u.z1,S=u.x0-i.x0,w=i.x1-u.x1,M=Math.min(v,y,S,w);p=M===v?"n":M===y?"s":M===S?"w":"e"}let m=(d.n||d.s)&&(d.e||d.w),_={...u,block:t,front:p,touch:d,corner:m,interior:g,d:t.d,dtype:t.dtype,id:s.lots.length};s.lots.push(_),t.lots.push(_)}}function x_(s){let t=s.rail,e=[];for(let n of s.lots){let i=!0,r=ie.half+1.5,a=[{axis:"x",c:ie.xw,a0:ie.zn+ie.R,a1:ie.zs-ie.R},{axis:"x",c:ie.xe,a0:ie.zn+ie.R,a1:ie.zs-ie.R},{axis:"z",c:ie.zn,a0:ie.xw+ie.R,a1:ie.xe-ie.R},{axis:"z",c:ie.zs,a0:ie.xw+ie.R,a1:ie.xe-ie.R}];for(let o of a){let l=s.stations.some(c=>o.axis==="x"?Math.abs(c.x-o.c)<2&&n.z1>c.z-95&&n.z0<c.z+95:Math.abs(c.z-o.c)<2&&n.x1>c.x-95&&n.x0<c.x+95)?13:r;o.axis==="x"?n.x1>o.c-l&&n.x0<o.c+l&&n.z1>o.a0&&n.z0<o.a1&&((n.x0+n.x1)/2<o.c?n.x1=o.c-l:n.x0=o.c+l):n.z1>o.c-l&&n.z0<o.c+l&&n.x1>o.a0&&n.x0<o.a1&&((n.z0+n.z1)/2<o.c?n.z1=o.c-l:n.z0=o.c+l)}if((n.x1-n.x0<5||n.z1-n.z0<5)&&(i=!1),i){let o=n0(n);for(let[l,c]of o)if(jl(t,l,c)<r){i=!1;break}}if(i){let o=ge.half+ge.promenade;for(let[l,c]of n0(n))if(pi(s,l,c)<o){i=!1;break}}if(i)for(let o of s.stations){let l=o.side==="w"?o.x+30:o.side==="e"?o.x-30:o.x,c=o.side==="n"?o.z+30:o.side==="s"?o.z-30:o.z,f=(n.x0+n.x1)/2,h=(n.z0+n.z1)/2;if(Math.abs(f-l)<34&&Math.abs(h-c)<40){i=!1;break}}i?e.push(n):n.block.lots=n.block.lots.filter(o=>o!==n)}s.lots=e,e.forEach((n,i)=>n.id=i)}function n0(s){let t=[],e=Math.max(2,Math.ceil((s.x1-s.x0)/4)),n=Math.max(2,Math.ceil((s.z1-s.z0)/4));for(let i=0;i<=e;i++)for(let r=0;r<=n;r++)i!==0&&i!==e&&r!==0&&r!==n||t.push([s.x0+(s.x1-s.x0)*i/e,s.z0+(s.z1-s.z0)*r/n]);return t.push([(s.x0+s.x1)/2,(s.z0+s.z1)/2]),t}function __(s){let t=s.river.pts,e=-1210,n=560,i=2250,r=480,a=2048,o=448,l=[];for(let p=0;p<t.length-1;p++)l.push([t[p][0],t[p][1],t[p+1][0],t[p+1][1]]);let c=20,f=Math.ceil(i/c)+1,h=Array.from({length:f},()=>[]);for(let p of l){let x=Math.floor((Math.min(p[0],p[2])-40-e)/c),g=Math.floor((Math.max(p[0],p[2])+40-e)/c);for(let m=Math.max(0,x);m<=Math.min(f-1,g);m++)h[m].push(p)}let u=new Float32Array(a*o),d=new Uint8Array(a*o);for(let p=0;p<o;p++){let x=n+(p+.5)/o*r;for(let g=0;g<a;g++){let m=e+(g+.5)/a*i,_=h[Math.floor((m-e)/c)],v=1e9;for(let S of _){let w=$l(m,x,S[0],S[1],S[2],S[3]);w<v&&(v=w)}let y=Math.min(v,60)-ge.half;u[p*a+g]=y,d[p*a+g]=xe(Math.round(128+y*8),0,255)}}s.river.field={x0:e,z0:n,w:i,h:r,TW:a,TH:o,data:u,tex:d},s.river.segs=l,s.river.buckets={BW:c,list:h,x0:e}}function $l(s,t,e,n,i,r){let a=i-e,o=r-n,l=a*a+o*o||1e-9,c=((s-e)*a+(t-n)*o)/l;return c=c<0?0:c>1?1:c,Math.hypot(s-e-a*c,t-n-o*c)}function di(s,t,e){let n=s.river.field,i=(t-n.x0)/n.w*n.TW-.5,r=(e-n.z0)/n.h*n.TH-.5;if(i<0||r<0||i>=n.TW-1||r>=n.TH-1)return 50;let a=Math.floor(i),o=Math.floor(r),l=i-a,c=r-o,f=n.data,h=o*n.TW+a;return(f[h]*(1-l)+f[h+1]*l)*(1-c)+(f[h+n.TW]*(1-l)+f[h+n.TW+1]*l)*c}function pi(s,t,e){let n=s.river.buckets,i=Math.floor((t-n.x0)/n.BW);if(i<0||i>=n.list.length)return 999;let r=999;for(let a of n.list[i]){let o=$l(t,e,a[0],a[1],a[2],a[3]);o<r&&(r=o)}return r}function v_(){let{xw:s,xe:t,zn:e,zs:n,R:i}=ie,r=[],a=(g,m)=>r.push([g,m]),o=(g,m,_,v)=>{for(let S=0;S<=24;S++){let w=_+(v-_)*S/24;a(g+Math.cos(w)*i,m+Math.sin(w)*i)}};a(s+i,e),a(t-i,e),o(t-i,e+i,-Math.PI/2,0),a(t,n-i),o(t-i,n-i,0,Math.PI/2),a(s+i,n),o(s+i,n-i,Math.PI/2,Math.PI),a(s,e+i),o(s+i,e+i,Math.PI,Math.PI*1.5);let l=[],c=[0],f=0;for(let g=1;g<r.length;g++)f+=Math.hypot(r[g][0]-r[g-1][0],r[g][1]-r[g-1][1]);let u=Math.round(f/2),d=0,p=0,x=g=>Math.hypot(r[g+1][0]-r[g][0],r[g+1][1]-r[g][1]);for(let g=0;g<u;g++){let m=g/u*f;for(;d<r.length-2&&m>p+x(d);)p+=x(d),d++;let _=x(d)||1,v=(m-p)/_;l.push([r[d][0]+(r[d+1][0]-r[d][0])*v,r[d][1]+(r[d+1][1]-r[d][1])*v]),g>0&&c.push(m)}return{pts:l,total:f,step:f/u,...ie}}function y_(s,t){let e=s.pts.length;t=(t%s.total+s.total)%s.total;let n=t/s.step,i=Math.floor(n)%e,r=(i+1)%e,a=n-Math.floor(n),o=s.pts[i],l=s.pts[r],c=l[0]-o[0],f=l[1]-o[1],h=Math.hypot(c,f)||1;return{x:o[0]+c*a,z:o[1]+f*a,dx:c/h,dz:f/h}}function M_(s,t){let{xw:e,xe:n,zn:i,zs:r}=ie,a=t.side==="w"?[e,t.at]:t.side==="e"?[n,t.at]:t.side==="n"?[t.at,i]:[t.at,r],o=0,l=1/0;return s.pts.forEach((c,f)=>{let h=(c[0]-a[0])**2+(c[1]-a[1])**2;h<l&&(l=h,o=f)}),o*s.step}function jl(s,t,e){let{xw:n,xe:i,zn:r,zs:a,R:o}=ie;if(t>n+40&&t<i-40&&e>r+40&&e<a-40||t<n-40||t>i+40||e<r-40||e>a+40)return 99;let l=Math.min(Math.max(t,n+o),i-o),c=Math.min(Math.max(e,r+o),a-o),f=t<n+o||t>i-o,h=e<r+o||e>a-o;return f&&h?Math.abs(Math.hypot(t-l,e-c)-o):Math.min(Math.abs(t-n),Math.abs(t-i),Math.abs(e-r),Math.abs(e-a))}function S_(s){for(let t of s.roads){let e=t.a1-t.a0,n=!1,i=0;for(let r=0;r<=e;r+=1){let a=t.a0+r,o=t.axis==="x"?a:t.c,l=t.axis==="x"?t.c:a,f=Math.min(di(s,o,l),di(s,t.axis==="x"?o:o-t.w/2,t.axis==="x"?l-t.w/2:l),di(s,t.axis==="x"?o:o+t.w/2,t.axis==="x"?l+t.w/2:l))<1.5;if(f&&!n&&(n=!0,i=a),(!f||r>=e)&&n){n=!1;let h=i-2.5,u=a+2.5,d=t.axis==="x"?{x0:h,x1:u,z0:t.z0-.6,z1:t.z1+.6}:{x0:t.x0-.6,x1:t.x1+.6,z0:h,z1:u};s.bridges.push({...d,road:t,axis:t.axis,a0:h,a1:u})}}}}function b_(s){let t=s.nodes,e=(o,l)=>Math.round(o*2)+","+Math.round(l*2),n=new Map,i=(o,l)=>{let c=e(o,l),f=n.get(c);return f||(f={id:t.length,x:o,z:l,edges:[],roads:[],wx:0,wz:0,signal:!1},t.push(f),n.set(c,f)),f},r=s.roads.filter(o=>o.axis==="x"),a=s.roads.filter(o=>o.axis==="z");for(let o of s.roads)o.stops=[];for(let o of r)for(let l of a)if(l.c>=o.a0-.5&&l.c<=o.a1+.5&&o.c>=l.a0-.5&&o.c<=l.a1+.5){let c=i(l.c,o.c);c.wx=Math.max(c.wx,l.w),c.wz=Math.max(c.wz,o.w),c.roads.includes(o)||c.roads.push(o),c.roads.includes(l)||c.roads.push(l),o.stops.push({t:l.c,n:c}),l.stops.push({t:o.c,n:c})}for(let o of s.roads){let l=o.axis==="x"?i(o.a0,o.c):i(o.c,o.a0),c=o.axis==="x"?i(o.a1,o.c):i(o.c,o.a1);o.stops.find(f=>f.n===l)||o.stops.push({t:o.a0,n:l}),o.stops.find(f=>f.n===c)||o.stops.push({t:o.a1,n:c});for(let f of[l,c])f.roads.includes(o)||f.roads.push(o),o.axis==="x"?f.wz=Math.max(f.wz,o.w):f.wx=Math.max(f.wx,o.w);o.stops.sort((f,h)=>f.t-h.t),o.stops=o.stops.filter((f,h,u)=>h===0||f.n!==u[h-1].n);for(let f=0;f<o.stops.length-1;f++){let h=o.stops[f].n,u=o.stops[f+1].n;if(h===u)continue;let d={id:s.edges.length,a:h,b:u,road:o,len:Math.abs(o.stops[f+1].t-o.stops[f].t)};s.edges.push(d),h.edges.push(d),u.edges.push(d)}}for(let o of t){let l=o.roads.filter(h=>h.kind==="arterial"||h.kind==="street"),c=l.some(h=>h.axis==="x"),f=l.some(h=>h.axis==="z");o.signal=c&&f&&o.edges.length>=3,o.major=o.roads.some(h=>h.kind==="arterial"),o.phase=Tn(Math.round(o.x),Math.round(o.z),5)*60,o.scramble=Math.abs(o.x-e0.x)<1&&Math.abs(o.z-e0.z)<1}}function w_(s){let t=ne.chunk,e=Math.ceil((ne.x1-ne.x0+80)/t),n=Math.ceil((ne.z1-ne.z0)/t);s.chunkGrid={C:t,nx:e,nz:n,x0:ne.x0,z0:ne.z0};let i=[];for(let o=0;o<n;o++)for(let l=0;l<e;l++)i.push({i:l,j:o,id:o*e+l,x0:ne.x0+l*t,z0:ne.z0+o*t,x1:ne.x0+(l+1)*t,z1:ne.z0+(o+1)*t,blocks:[],lots:[],roads:[],nodes:[],edges:[],bridges:[]});s.chunks=i;let r=(o,l)=>{let c=xe(Math.floor((o.x0-ne.x0)/t),0,e-1),f=xe(Math.floor((o.x1-ne.x0)/t),0,e-1),h=xe(Math.floor((o.z0-ne.z0)/t),0,n-1),u=xe(Math.floor((o.z1-ne.z0)/t),0,n-1);for(let d=h;d<=u;d++)for(let p=c;p<=f;p++)l(i[d*e+p])},a=(o,l)=>{let c=xe(Math.floor((o-ne.x0)/t),0,e-1),f=xe(Math.floor((l-ne.z0)/t),0,n-1);return i[f*e+c]};s.chunkAt=a;for(let o of s.blocks)a((o.x0+o.x1)/2,(o.z0+o.z1)/2).blocks.push(o);for(let o of s.lots)a((o.x0+o.x1)/2,(o.z0+o.z1)/2).lots.push(o);for(let o of s.roads)r(o,l=>l.roads.push(o));for(let o of s.nodes)a(o.x,o.z).nodes.push(o);for(let o of s.edges)a((o.a.x+o.b.x)/2,(o.a.z+o.b.z)/2).edges.push(o);for(let o of s.bridges)a((o.x0+o.x1)/2,(o.z0+o.z1)/2).bridges.push(o)}var ss=8,Ql=-1320,tc=-1320,mr=300,af=330,ec=class s{constructor(t){this.city=t,this.cells=new Array(mr*af),this.chunks=new Map,this.stamp=1,this.tmp=[]}_cellRange(t){let e=Math.max(0,Math.floor((t.x0-Ql)/ss)),n=Math.min(mr-1,Math.floor((t.x1-Ql)/ss)),i=Math.max(0,Math.floor((t.z0-tc)/ss)),r=Math.min(af-1,Math.floor((t.z1-tc)/ss));return[e,n,i,r]}_insert(t){t._s=0;let[e,n,i,r]=this._cellRange(t);for(let a=i;a<=r;a++)for(let o=e;o<=n;o++){let l=a*mr+o;(this.cells[l]||(this.cells[l]=[])).push(t)}}_remove(t){let[e,n,i,r]=this._cellRange(t);for(let a=i;a<=r;a++)for(let o=e;o<=n;o++){let l=this.cells[a*mr+o];if(!l)continue;let c=l.indexOf(t);c>=0&&(l[c]=l[l.length-1],l.pop())}}addStatic(t){this._insert(t)}addChunk(t,e){for(let n of e)this._insert(n);return this.chunks.set(t,e),t}removeChunk(t){let e=this.chunks.get(t);if(e){for(let n of e)this._remove(n);this.chunks.delete(t)}}query(t,e,n,i){let r=this.tmp;r.length=0;let a=++this.stamp,o=Math.max(0,Math.floor((t-Ql)/ss)),l=Math.min(mr-1,Math.floor((n-Ql)/ss)),c=Math.max(0,Math.floor((e-tc)/ss)),f=Math.min(af-1,Math.floor((i-tc)/ss));for(let h=c;h<=f;h++)for(let u=o;u<=l;u++){let d=this.cells[h*mr+u];if(d)for(let p=0;p<d.length;p++){let x=d[p];x._s!==a&&(x._s=a,!(x.x1<t||x.x0>n||x.z1<e||x.z0>i)&&r.push(x))}}return r}onBridge(t,e){for(let n of this.city.bridges)if(t>n.x0&&t<n.x1&&e>n.z0&&e<n.z1)return!0;return!1}baseHeight(t,e){return t>ne.coastX?-6:e>560&&e<1040&&di(this.city,t,e)<0&&!this.onBridge(t,e)?ge.bed:0}inRiver(t,e){return e>560&&e<1040&&di(this.city,t,e)<0&&!this.onBridge(t,e)}static top(t,e,n){if(t.t===1){let i;switch(t.d){case 0:i=(e-t.x0)/(t.x1-t.x0);break;case 1:i=(t.x1-e)/(t.x1-t.x0);break;case 2:i=(n-t.z0)/(t.z1-t.z0);break;default:i=(t.z1-n)/(t.z1-t.z0)}return i=i<0?0:i>1?1:i,t.y0+(t.y1-t.y0)*i}return t.y1}groundAt(t,e,n,i=.18){let r=this.baseHeight(t,e),a=this.query(t-i,e-i,t+i,e+i),o=r===ge.bed;for(let l of a){if(l.t===2){if(l.y1>n||E_(t,e,l.ax,l.az,l.bx,l.bz)>(l.r+i)*(l.r+i))continue;l.y1>r&&(r=l.y1);continue}if(t<l.x0-i||t>l.x1+i||e<l.z0-i||e>l.z1+i||o&&l.m===9)continue;let c;l.t===1?c=s.top(l,gr(t,l.x0,l.x1),gr(e,l.z0,l.z1)):c=l.y1,c<=n&&c>r&&(r=c)}return r}pushOut(t,e,n,i,r){let a=!1,o=this.inRiver(t.x,t.z);for(let c=0;c<3;c++){let f=this.query(t.x-i-.1,t.z-i-.1,t.x+i+.1,t.z+i+.1),h=!1;for(let u of f){if(u.t===2){if(u.y1<=e+r||u.y0>=e+n)continue;let v=s0(t.x,t.z,u.ax,u.az,u.bx,u.bz),y=t.x-v[0],S=t.z-v[1],w=Math.hypot(y,S),M=i+u.r;w<M&&w>1e-6&&(t.x=v[0]+y/w*M,t.z=v[1]+S/w*M,h=!0);continue}if(o&&u.m===9)continue;let d=u.y1;if(u.t===1&&(d=s.top(u,gr(t.x,u.x0,u.x1),gr(t.z,u.z0,u.z1))),d<=e+r||u.y0>=e+n)continue;let p=gr(t.x,u.x0,u.x1),x=gr(t.z,u.z0,u.z1),g=t.x-p,m=t.z-x,_=g*g+m*m;if(!(_>=i*i)){if(_>1e-10){let v=Math.sqrt(_);t.x=p+g/v*i,t.z=x+m/v*i}else{let v=t.x-u.x0,y=u.x1-t.x,S=t.z-u.z0,w=u.z1-t.z,M=Math.min(v,y,S,w);M===v?t.x=u.x0-i:M===y?t.x=u.x1+i:M===S?t.z=u.z0-i:t.z=u.z1+i}h=!0}}if(!h)break;a=!0}let l=ne;return t.x<l.x0+2&&(t.x=l.x0+2,a=!0),t.x>l.coastX-.4&&(t.x=l.coastX-.4,a=!0),t.z<l.z0+2&&(t.z=l.z0+2,a=!0),t.z>l.z1-2&&(t.z=l.z1-2,a=!0),a}ceilingAt(t,e,n,i=.25){let r=1/0,a=this.query(t-i,e-i,t+i,e+i);for(let o of a)o.t!==2&&(t<o.x0-i*.5||t>o.x1+i*.5||e<o.z0-i*.5||e>o.z1+i*.5||o.y0>n&&o.y0<r&&(r=o.y0));return r}ray(t,e,n,i,r,a,o){let l=t+i*o,c=n+a*o,f=this.query(Math.min(t,l)-.5,Math.min(n,c)-.5,Math.max(t,l)+.5,Math.max(n,c)+.5),h=o,u=this.inRiver(t,n);for(let p of f){if(u&&p.m===9||p.t===2&&p.r<.1||p.y1-p.y0<.3&&p.t!==1)continue;let x=T_(t,e,n,i,r,a,p.x0,p.y0,p.z0,p.x1,p.t===1?Math.max(p.y0,p.y1):p.y1,p.z1);x>=0&&x<h&&(h=x)}let d=this.baseHeight(t,n);if(r<-1e-4){let p=(d+.05-e)/r;p>=0&&p<h&&(h=p)}return h}};function gr(s,t,e){return s<t?t:s>e?e:s}function s0(s,t,e,n,i,r){let a=i-e,o=r-n,l=a*a+o*o||1e-9,c=((s-e)*a+(t-n)*o)/l;return c=c<0?0:c>1?1:c,[e+a*c,n+o*c]}function E_(s,t,e,n,i,r){let a=s0(s,t,e,n,i,r);return(s-a[0])**2+(t-a[1])**2}function T_(s,t,e,n,i,r,a,o,l,c,f,h){let u=-1/0,d=1/0,p=[[s,n,a,c],[t,i,o,f],[e,r,l,h]];for(let[x,g,m,_]of p){if(Math.abs(g)<1e-9){if(x<m||x>_)return-1;continue}let v=(m-x)/g,y=(_-x)/g;if(v>y){let S=v;v=y,y=S}if(v>u&&(u=v),y<d&&(d=y),u>d)return-1}return d<0?-1:u<0?0:u}var It=.14,rs="#c8402a";function r0(s,t,e){let n={yoyogi:R_,shiba:C_,asakusa:P_}[s.kind];n&&n(s.block,t,e,new Le(s.block.seed))}function of(s){return{x0:s.x0+s.sw.w,z0:s.z0+s.sw.n,x1:s.x1-s.sw.e,z1:s.z1-s.sw.s}}function lf(s,t,e,n,i=It+.02,r="#ffffff"){s.reset().mat(n,0,yn).hex(r);for(let a=0;a<t.length-1;a++){let[o,l]=t[a],[c,f]=t[a+1],h=c-o,u=f-l,d=Math.hypot(h,u)||1,p=-u/d*e/2,x=h/d*e/2,g=h/d*e/2,m=u/d*e/2;s.quad(o-p-g,i,l-x-m,o+p-g,i,l+x-m,c+p+g,i,f+x+m,c-p+g,i,f-x+m,o/3,l/3,c/3,f/3)}}function a0(s,t,e,n){for(let i of s)for(let r=0;r<i.pts.length-1;r++)if($l(t,e,i.pts[r][0],i.pts[r][1],i.pts[r+1][0],i.pts[r+1][1])<i.w/2+n)return!0;return!1}function cf(s,t,e,n,i,r=It){let a=s.mb,o=n.range(.9,1.5),l=(i==="pine"?6:5)*o;a.at(t,r,e,n.next()*6.28).mat(A.BARK).hex("#4a3a2c").cyl(0,0,0,.3*o,.18*o,l,5,0);let c=i==="pine"?["#2c4628","#35502e","#28402a"]:i==="cherry"?["#f6c6d3","#f2b6c8","#f9d6e0"]:["#3e6a2c","#4a7834","#36602a","#527f3a","#2f5426"];a.mat(i==="cherry"?A.BLOSSOM:A.FOLIAGE,0,ui);let f=i==="pine"?3:2;for(let h=0;h<f;h++){let u=n.next()*6.28,d=h===0?0:n.range(.8,1.6)*o;i==="pine"?a.hex(n.pick(c)).blob(Math.cos(u)*d,l-.6+h*1.1*o,Math.sin(u)*d,2.2*o,.8*o,2*o,6,3,.25,t*7+e*3+h|0):a.hex(n.pick(c)).blob(Math.cos(u)*d,l+n.range(0,1.2)*o,Math.sin(u)*d,n.range(2.4,3.2)*o,n.range(2,2.8)*o,n.range(2.4,3.2)*o,6,4,.28,t*7+e*3+h|0)}a.reset(),s.box(t-.3*o,r,e-.3*o,t+.3*o,r+l,e+.3*o)}function nc(s,t,e,n,i,r,a,o={}){let l=s.mb,c=new $t(t,e,n),f=o.base||1.2,h=o.col||rs,u=o.wall||"#efe8dc",d=o.roof||A.ROOF_TILE_GREY,p=o.roofC||"#ffffff";l.at(t,0,e,n).white(),l.mat(A.STONE_PATH).hex("#a8a296").box(-i/2-1,0,-r/2-1,i/2+1,f,r/2+1,{tile:2}),c.box(s,-i/2-1,0,-r/2-1,i/2+1,f,r/2+1),l.box(-i/4,0,r/2+1,i/4,f*.5,r/2+1+f),c.ramp(s,-i/4,r/2+1,i/4,r/2+1+f*1.6,f,0,"+z"),l.mat(A.F_BLANK).hex(u).box(-i/2+.6,f,-r/2+.6,i/2-.6,f+a,r/2-.6),c.box(s,-i/2+.6,f,-r/2+.6,i/2-.6,f+a,r/2-.6);let x=Math.max(2,Math.round(i/4));for(let y=0;y<x;y++){let S=-i/2+.6+(i-1.2)*(y+.5)/x;l.mat(A.SHOJI,o.lit?1.2:0,0,.1).hex("#fff2dc").box(S-(i-1.2)/x/2+.25,f,r/2-.62,S+(i-1.2)/x/2-.25,f+a*.8,r/2-.58,{sides:4,top:!1})}l.mat(A.PAINT).hex(h);let g=Math.max(2,Math.round(i/3.2));for(let y=0;y<=g;y++){let S=-i/2+i*y/g;for(let w of[-r/2,r/2])l.cyl(S,f,w,.32,.3,a,8,0)}let m=Math.max(1,Math.round(r/3.2));for(let y=1;y<m;y++)for(let S of[-i/2,i/2])l.cyl(S,f,-r/2+r*y/m,.32,.3,a,8,0);l.box(-i/2-.4,f+a-.6,-r/2-.4,i/2+.4,f+a,r/2+.4),l.hex("#2e7a5a").box(-i/2-.8,f+a,-r/2-.8,i/2+.8,f+a+.5,r/2+.8);let _=o.roofH||Math.min(i,r)*.45,v=o.over||2.6;return l.mat(d).hex(p),ic(l,-i/2-v,-r/2-v,i/2+v,r/2+v,f+a+.5,1.4,1.6),l.hipRoof(-i/2-v+1.6,-r/2-v+1.6,i/2+v-1.6,r/2+v-1.6,f+a+1.9,_,0,3),l.mat(A.ROOF_TILE_GREY).hex("#404448"),i>=r&&l.box(-i/2-v+1.6+(r+2*v-3.2)/2,f+a+1.9+_-.1,-.35,i/2+v-1.6-(r+2*v-3.2)/2,f+a+1.9+_+.6,.35),l.reset(),f+a+1.9+_}function ic(s,t,e,n,i,r,a,o){let l=[[t,e],[n,e],[n,i],[t,i]],c=[[t+o,e+o],[n-o,e+o],[n-o,i-o],[t+o,i-o]];for(let f=0;f<4;f++){let h=(f+1)%4;s.quad(l[h][0],r+.25,l[h][1],l[f][0],r+.25,l[f][1],c[f][0],r+a,c[f][1],c[h][0],r+a,c[h][1],0,0,Math.hypot(l[h][0]-l[f][0],l[h][1]-l[f][1])/3,a/2),s.quad(l[f][0],r+.25,l[f][1],l[h][0],r+.25,l[h][1],c[h][0],r,c[h][1],c[f][0],r,c[f][1])}for(let f=0;f<4;f++){let h=(f+1)%4;s.quad(l[f][0],r,l[f][1],l[h][0],r,l[h][1],l[h][0],r+.25,l[h][1],l[f][0],r+.25,l[f][1])}}function A_(s,t,e,n=5,i=9){let r=s.mb,a=1,o=i;r.at(t,0,e,0).mat(A.STONE_PATH).hex("#a8a296").box(-o/2-1.5,0,-o/2-1.5,o/2+1.5,a,o/2+1.5,{tile:2}),s.box(t-o/2-1.5,0,e-o/2-1.5,t+o/2+1.5,a,e+o/2+1.5),s.box(t-o/2,a,e-o/2,t+o/2,a+40,e+o/2);for(let l=0;l<n;l++){let c=l===0?4.4:3.2;r.mat(A.PAINT).hex(rs).box(-o/2,a,-o/2,o/2,a+c,o/2),r.mat(A.SHOJI,1,0,.15).hex("#ffe8c8");for(let[h,u,d]of[[0,o/2+.01,0],[0,-o/2-.01,Math.PI],[o/2+.01,0,Math.PI/2],[-o/2-.01,0,-Math.PI/2]])r.at(t+h,0,e+u,d).box(-o*.18,a+.4,0,o*.18,a+c*.75,.02,{sides:4,top:!1});r.at(t,0,e,0);let f=2.4-l*.12;r.mat(A.PAINT).hex("#e8e0c8").box(-o/2-.3,a+c-.4,-o/2-.3,o/2+.3,a+c,o/2+.3),r.mat(A.ROOF_TILE_GREY).hex("#ffffff"),ic(r,-o/2-f,-o/2-f,o/2+f,o/2+f,a+c,1.3,f+.1),a+=c+1.1,o*=.88}r.mat(A.ROOF_TILE_GREY).hex("#ffffff").hipRoof(-o/2-1,-o/2-1,o/2+1,o/2+1,a-1.1,2.2,0,2),r.mat(A.METAL).hex("#8a7a40").cyl(0,a+1,0,.25,.15,9,6,1);for(let l=0;l<9;l++)r.cyl(0,a+2+l*.8,0,.6,.6,.12,8,3);r.reset(),s.light(t,6,e+i,re("#ffd6a0"),2,16,.05,{pool:6,halo:0}),s.gb.wallPool(t,a/2,e+i/2+.1,0,1,i,a,re("#ffb070"),.25,.05)}function sc(s,t,e,n,i,r,a,o={}){let l=s.mb,c=new $t(t,e,n);l.at(t,0,e,n).mat(A.STONE_PATH).hex("#a8a296").box(-i/2,0,-r/2,i/2,.4,r/2,{tile:2}),l.mat(A.PAINT).hex(o.col||rs);let f=[-i/2+.5,-i/6,i/6,i/2-.5];for(let h of f)for(let u of[-r/2+.5,0,r/2-.5])l.cyl(h,.4,u,.4,.36,a*.48,8,0),c.box(s,h-.4,0,u-.4,h+.4,a*.48,u+.4);l.mat(A.F_BLANK).hex("#3a2a22");for(let h of[-1,1])l.box(h>0?i/6+.4:-i/2+.5,.4,-r/2+.6,h>0?i/2-.5:-i/6-.4,a*.45,-r/2+1.2),c.box(s,h>0?i/6+.4:-i/2+.5,.4,-r/2+.6,h>0?i/2-.5:-i/6-.4,a*.45,r/2-.6);l.mat(A.PAINT).hex(o.col||rs).box(-i/2-.4,a*.48,-r/2-.4,i/2+.4,a*.48+.8,r/2+.4),l.mat(A.ROOF_TILE_GREY).hex("#ffffff"),ic(l,-i/2-2,-r/2-2,i/2+2,r/2+2,a*.48+.8,1.2,2),o.upper!==!1?(l.mat(A.PAINT).hex(o.col||rs).box(-i/2+1,a*.48+1.6,-r/2+1,i/2-1,a*.8,r/2-1),l.mat(A.SHOJI,.9,0,.12).hex("#ffe6c0").box(-i/2+2,a*.52+1.6,r/2-.99,i/2-2,a*.76,r/2-.98,{sides:4,top:!1}),l.mat(A.ROOF_TILE_GREY).hex("#ffffff"),ic(l,-i/2-1.5,-r/2-1.5,i/2+1.5,r/2+1.5,a*.8,1.3,2.2),l.hipRoof(-i/2+.7,-r/2+.7,i/2-.7,r/2-.7,a*.8+1.3,a*.2,0,3)):l.hipRoof(-i/2+0,-r/2+0,i/2,r/2,a*.48+2,a*.25,0,3),l.reset()}function R_(s,t,e,n){let i=t.mb,r=of(s),a=(r.x0+r.x1)/2,o={precinct:{x0:a-48,x1:a+48,z0:r.z0+22,z1:r.z0+118},pond:{x:r.x0+70,z:r.z1-110,rx:28,rz:18},lawn:{x0:a+30,x1:r.x1-10,z0:r.z1-170,z1:r.z1-20}},l=[{pts:[[a,r.z1+4],[a,o.precinct.z1]],w:11,layer:A.GRAVEL},{pts:[[r.x1+4,(r.z0+r.z1)/2-40],[a+30,(r.z0+r.z1)/2-40],[a,(r.z0+r.z1)/2-20]],w:7,layer:A.GRAVEL},{pts:[[a,r.z1-70],[o.pond.x+30,o.pond.z+4],[o.pond.x-32,o.pond.z+26],[r.x0-4,o.pond.z+40]],w:5,layer:A.STONE_PATH},{pts:[[a,r.z1-60],[a+50,r.z1-100],[a+60,r.z1-150],[a+30,r.z1-190],[a,r.z1-200]],w:4.5,layer:A.STONE_PATH},{pts:[[r.x0-4,(r.z0+r.z1)/2-60],[a-50,(r.z0+r.z1)/2-50],[a,(r.z0+r.z1)/2-30]],w:5,layer:A.GRAVEL}];for(let p of l)lf(i,p.pts,p.w,p.layer,It+.02+(p.layer===A.STONE_PATH?.01:0),p.layer===A.GRAVEL?"#f0ece4":"#ffffff");i.reset().mat(A.GRASS,0,yn).hex("#c8e0a8").flat(o.lawn.x0,o.lawn.z0,o.lawn.x1,o.lawn.z1,It+.01,4);{let{x:p,z:x,rx:g,rz:m}=o.pond,_=20;i.reset().mat(A.WATER_DARK,0,yn|Hn).hex("#40525c");for(let w=0;w<_;w++){let M=w/_*Math.PI*2,b=(w+1)/_*Math.PI*2;i.quad(p,It+.03,x,p+Math.cos(b)*g,It+.03,x+Math.sin(b)*m,p+Math.cos(b)*g,It+.03,x+Math.sin(b)*m,p+Math.cos(M)*g,It+.03,x+Math.sin(M)*m)}i.mat(A.STONE_PATH).hex("#8a867c");for(let w=0;w<_;w++){let M=w/_*Math.PI*2,b=(w+1)/_*Math.PI*2,L=[p+Math.cos(M)*(g+1.2),x+Math.sin(M)*(m+1.2)],R=[p+Math.cos(b)*(g+1.2),x+Math.sin(b)*(m+1.2)],I=[p+Math.cos(M)*g,x+Math.sin(M)*m],N=[p+Math.cos(b)*g,x+Math.sin(b)*m];i.quad(I[0],It+.25,I[1],N[0],It+.25,N[1],R[0],It+.25,R[1],L[0],It+.25,L[1]),i.wall(N[0],N[1],I[0],I[1],It,It+.25,0,0,1,.1)}i.mat(A.PAINT).hex(rs);let v=p-4,y=x-m-2,S=x+m+2;for(let w=0;w<10;w++){let M=w/10,b=(w+1)/10,L=It+.3+Math.sin(M*Math.PI)*1.4,R=It+.3+Math.sin(b*Math.PI)*1.4,I=y+(S-y)*M,N=y+(S-y)*b;i.mat(A.WOOD).hex("#8a6440").quad(v-1.2,L,I,v-1.2,R,N,v+1.2,R,N,v+1.2,L,I),i.mat(A.PAINT).hex(rs).beam(v-1.2,L+.9,I,v-1.2,R+.9,N,.1,.1).beam(v+1.2,L+.9,I,v+1.2,R+.9,N,.1,.1),t.ramp(v-1.2,It,Math.min(I,N),v+1.2,Math.max(L,R),Math.max(I,N),R>L?2:3)}for(let w=0;w<_;w++){let M=w/_*Math.PI*2,b=(w+1)/_*Math.PI*2,L=p+Math.cos(M)*(g+.3),R=x+Math.sin(M)*(m+.3),I=p+Math.cos(b)*(g+.3),N=x+Math.sin(b)*(m+.3);Math.abs((L+I)/2-v)<2||t.seg(L,R,I,N,0,1,.3)}l.push({pts:[[p-g-4,x],[p+g+4,x]],w:m*2+6})}let c=o.precinct;i.reset().mat(A.GRAVEL,0,yn).hex("#f4f0e8").flat(c.x0,c.z0,c.x1,c.z1,It+.02,3);let f=(p,x,g,m)=>{i.reset().mat(A.F_BLANK).hex("#7a5a3e").box(p,It,x,g,It+3.6,m),i.mat(A.ROOF_TILE_GREEN).hex("#ffffff").gableRoof(p,x,g,m,It+3.6,1.2,g-p>m-x,.9,3),t.box(p,0,x,g,It+4.8,m)},h=7;f(c.x0,c.z0,c.x1,c.z0+1.6),f(c.x0,c.z0,c.x0+1.6,c.z1),f(c.x1-1.6,c.z0,c.x1,c.z1),f(c.x0,c.z1-1.6,a-h,c.z1),f(a+h,c.z1-1.6,c.x1,c.z1),sc(t,a,c.z1-.8,0,h*2+2,7,11,{col:"#7a5a3e",upper:!1}),nc(t,a,c.z0+22,0,30,18,6.5,{col:"#6e4e34",wall:"#e8dcc4",roof:A.ROOF_TILE_GREEN,roofH:7,over:3.4,lit:!0}),nc(t,a,c.z0+50,0,22,10,5,{col:"#6e4e34",wall:"#e8dcc4",roof:A.ROOF_TILE_GREEN,roofH:4.5,over:2.8,lit:!0,base:.8});for(let p of[-1,1]){let x=a+p*26,g=c.z0+72;sn(t,x,g,"zelkova",1.9,It),i.reset().mat(A.WHITE).hex("#e8dcc0").cyl(x,It+1.6,g,.55,.55,.12,8,0),Ts(t,a+p*10,c.z0+66,1.4,.05),Ts(t,a+p*10,c.z1-10,1.4,.05)}for(let p of[-6,-2,2,6])jn(t,a+p,It+5.2,c.z0+56.2,.05,1.3,"lantern");Ea(t,a,r.z1-12,0,12,12,"#6a5444"),Ea(t,a,c.z1+60,0,13,13.5,"#6a5444"),Ea(t,a,c.z1+14,0,10,10,"#6a5444");{let p=c.z1+70,x=p+26,g=["#e8e0d0","#c8402a","#2a4a8a","#e8c040","#f0f0f0","#3a7a4a"];for(let m of[-1,1]){let _=a+m*8.6;i.reset().mat(A.WOOD).hex("#5a4030").box(_-.9,It,p,_+.9,It+.6,x);for(let v=0;v<3;v++)for(let y=0;y<15;y++){let S=p+1+y*1.65+v%2*.8;S>x-.8||(i.mat(A.PAINT).hex(g[(y*3+v*5+(m>0?1:0))%g.length]),i.at(_,It+.6+v*1.15+.55,S,0),i.box(-.55,-.55,-.75,.55,.55,.75),i.reset())}t.box(_-.9,0,p,_+.9,It+4.2,x)}}for(let p=c.z1+4;p<r.z1-6;p+=18)for(let x of[-1,1])p>c.z1+68&&p<c.z1+98||Ts(t,a+x*7.2,p,1.2,.05+n.next()*.1);for(let p of l.slice(1,5))for(let x=0;x<p.pts.length-1;x++){let[g,m]=p.pts[x],[_,v]=p.pts[x+1],y=Math.hypot(_-g,v-m);for(let S=8;S<y-4;S+=26){let w=g+(_-g)*S/y,M=m+(v-m)*S/y,b=-(v-m)/y,L=(_-g)/y,R=(S/26|0)%2?1:-1;An(t,w+b*R*(p.w/2+.6),M+L*R*(p.w/2+.6),Math.atan2(-b*R,-L*R),"classic",.05+n.next()*.15)}}for(let p=0;p<8;p++)Vn(i,o.lawn.x0+8+p*9,o.lawn.z1+2,Math.PI);is(t,r.x1-2,(r.z0+r.z1)/2-46,-Math.PI/2,2);let u=(p,x)=>p>c.x0-6&&p<c.x1+6&&x>c.z0-6&&x<c.z1+6||p>o.lawn.x0&&p<o.lawn.x1&&x>o.lawn.z0&&x<o.lawn.z1||((p-o.pond.x)/(o.pond.rx+6))**2+((x-o.pond.z)/(o.pond.rz+6))**2<1?!0:a0(l,p,x,3.5),d=8.5;for(let p=r.x0+4;p<r.x1-3;p+=d)for(let x=r.z0+4;x<r.z1-3;x+=d){let g=p+n.range(-3,3),m=x+n.range(-3,3);if(u(g,m)||n.chance(.18))continue;let _=n.next();cf(t,g,m,n,_<.25?"pine":"broad")}for(let p=o.lawn.x0+6;p<o.lawn.x1;p+=14)for(let x of[o.lawn.z0+4,o.lawn.z1-4])sn(t,p+n.range(-2,2),x,"cherry",n.range(1.1,1.4),It)}function C_(s,t,e,n){let i=t.mb,r=of(s),a=r.x1-120,o=r.z0+140;I_(t,a,o,200),i.reset().mat(A.PLAZA,0,yn).hex("#ffffff").flat(a-34,o-30,a+34,o+42,It+.02,4);let l=r.x0+70,c=r.z0+130;nc(t,l,c,0,30,24,8,{roof:A.ROOF_TILE_GREY,roofH:9,over:3.6,lit:!0,base:2}),sc(t,l,r.z1-8,0,20,10,18);let f=[{pts:[[l,r.z1+4],[l,c+16]],w:9,layer:A.STONE_PATH},{pts:[[a,r.z1+4],[a,o+42]],w:9,layer:A.PLAZA},{pts:[[l,(c+r.z1)/2+20],[a-34,o+20]],w:6,layer:A.STONE_PATH},{pts:[[r.x1+4,o],[a+34,o]],w:7,layer:A.PLAZA}];for(let u of f)lf(i,u.pts,u.w,u.layer,It+.025);for(let u=c+20;u<r.z1-14;u+=12)for(let d of[-1,1])Ts(t,l+d*6,u,1,.05+n.next()*.1);for(let u=0;u<24;u++){let d=l-30+u%12*1.4,p=c+30+Math.floor(u/12)*1.6;i.reset().mat(A.CONCRETE).hex("#9a968e").cyl(d,It,p,.22,.18,.7,6,0),i.blob(d,It+.85,p,.17,.2,.17,6,4,0,u),i.mat(A.PAINT).hex("#d02a20").cyl(d,It+.45,p,.25,.2,.22,6,0),i.mat(A.PAINT).hex("#f0e8d8"),i.beam(d,It+1.15,p,d+.01,It+1.5,p+.01,.02,.02)}for(let u of f)for(let d=0;d<u.pts.length-1;d++){let[p,x]=u.pts[d],[g,m]=u.pts[d+1],_=Math.hypot(g-p,m-x);for(let v=6;v<_-3;v+=22){let y=p+(g-p)*v/_,S=x+(m-x)*v/_,w=-(m-x)/_,M=(g-p)/_;for(let b of[-1,1])An(t,y+w*b*(u.w/2+.6),S+M*b*(u.w/2+.6),Math.atan2(-w*b,-M*b),"classic",.05+n.next()*.15)}}let h=(u,d)=>Math.abs(u-a)<38&&d>o-34&&d<o+46||Math.abs(u-l)<26&&Math.abs(d-c)<22||Math.abs(u-l)<18&&d>r.z1-18||u>l-32&&u<l-12&&d>c+28&&d<c+34||jl(e.rail,u,d)<12?!0:a0(f,u,d,3);for(let u=r.x0+4;u<r.x1-3;u+=9)for(let d=r.z0+4;d<r.z1-3;d+=9){let p=u+n.range(-3,3),x=d+n.range(-3,3);if(h(p,x)||n.chance(.3))continue;let g=n.next();cf(t,p,x,n,g<.25?"cherry":g<.4?"pine":"broad")}}function I_(s,t,e,n){let i=s.mb,r=m=>m<150?3.6+18*Math.pow(1-m/150,2):3.6-(m-150)*.045,a=[];for(let m=0;m<=170;m+=m<30?5:6)a.push(m);let o=m=>Math.floor(m/25)%2===0?"#e8501e":"#f2f0ea";i.reset();let l=(m,_,v,y,S,w,M)=>i.beam(t+m,_,e+v,t+y,S,e+w,M,M);for(let m=0;m<a.length-1;m++){let _=a[m],v=a[m+1],y=r(_),S=r(v),w=o((_+v)/2);i.mat(A.PAINT,.55,0,0).hex(w);let M=_<60?1.4:.9,b=I=>[[-I,-I],[I,-I],[I,I],[-I,I]],L=b(y),R=b(S);for(let I=0;I<4;I++)l(L[I][0],_,L[I][1],R[I][0],v,R[I][1],M);for(let I=0;I<4;I++){let N=(I+1)%4;l(L[I][0],_,L[I][1],R[N][0],v,R[N][1],.35),l(L[N][0],_,L[N][1],R[I][0],v,R[I][1],.35),l(R[I][0],v,R[I][1],R[N][0],v,R[N][1],.45)}}i.mat(A.PAINT,.55,0,0).hex("#e8501e");for(let m=0;m<4;m++){let _=r(0),v=[[-_,-_],[_,-_],[_,_],[-_,_]],y=v[m],S=v[(m+1)%4];for(let w=0;w<8;w++){let M=w/8,b=(w+1)/8,L=18+Math.sin(M*Math.PI)*9,R=18+Math.sin(b*Math.PI)*9,I=r(L),N=r(R),B=I/_,C=N/_;l((y[0]+(S[0]-y[0])*M)*B,L-9,(y[1]+(S[1]-y[1])*M)*B,(y[0]+(S[0]-y[0])*b)*C,R-9,(y[1]+(S[1]-y[1])*b)*C,.8)}}let c=(m,_,v)=>{i.mat(A.F_GLASS_DARK,0,Hn,1).hex("#ffffff");let y=_*2/3.4,S=v/3.4;i.wall(t+_,e-_,t-_,e-_,m,m+v,0,0,y/4,S/4),i.wall(t+_,e+_,t+_,e-_,m,m+v,0,0,y/4,S/4),i.wall(t-_,e+_,t+_,e+_,m,m+v,0,0,y/4,S/4),i.wall(t-_,e-_,t-_,e+_,m,m+v,0,0,y/4,S/4),i.mat(A.WHITE,2.4,0,0).hex("#fff2dc"),i.box(t-_-.05,m+.4,e-_-.05,t+_+.05,m+1,e+_+.05,{top:!1}),i.mat(A.PAINT).hex("#f2f0ea").box(t-_-.4,m-1,e-_-.4,t+_+.4,m,e+_+.4,{bottom:!0}),i.box(t-_-.4,m+v,e-_-.4,t+_+.4,m+v+.8,e+_+.4)};c(90,r(90)+2.5,8),c(150,r(150)+1.6,5),i.mat(A.PAINT,.55,0,0).hex("#f2f0ea").cyl(t,170,e,1.2,.8,14,6,1),i.hex("#e8501e").cyl(t,184,e,.7,.3,n-184,6,1),i.reset();let f=re("#ff2a1a");for(let m of[n,170,152,96])s.light(t,m+.5,e,f,1,1,0,{always:!0,pool:0,halo:1.6,haloI:1.2});for(let[m,_]of[[-1,-1],[1,-1],[1,1],[-1,1]])s.light(t+m*22,2,e+_*22,re("#ffb060"),3,30,0,{pool:8,halo:1.2,haloI:.6}),s.box(t+m*21.6-1.6,0,e+_*21.6-1.6,t+m*21.6+1.6,30,e+_*21.6+1.6);i.mat(A.F_GLASS_TEAL,0,0,.9).hex("#ffffff");let h=t-16,u=t+16,d=e-12,p=e+12,x=15;i.wall(u,d,h,d,0,x,0,0,32/3.4/4,x/3.4/4),i.wall(u,p,u,d,0,x,0,0,24/3.4/4,x/3.4/4),i.wall(h,p,u,p,0,x,0,0,32/3.4/4,x/3.4/4),i.wall(h,d,h,p,0,x,0,0,24/3.4/4,x/3.4/4),i.mat(A.ROOF_CONCRETE).white().flat(h,d,u,p,x,6),s.box(h,0,d,u,x,p);let g=Bt.company&&Bt.company[3];g&&s.sb.reset().mat(0,1.6,0,.1).white().sign(t,x-3.2,p+.05,14,14/g.aspect,0,g)}function P_(s,t,e,n){let i=t.mb,r=t.sb,a=of(s),o=Math.round((a.x0+a.x1)/2+12),l=a.z1-6,c=a.z1-120,f=a.z0+50;lf(i,[[o,a.z1+4],[o,f+18]],9,A.STONE_PATH,It+.02),i.reset().mat(A.STONE_PATH,0,yn).hex("#e8e4dc").flat(o-40,f+16,o+40,c-6,It+.015,3),sc(t,o,l,0,13,8,12,{upper:!1});{let p=Bt.lantern[1];r.reset().at(o,2,l,0).mat(0,1,0,0).white(),r.cylUV(0,0,0,.9,1.75,.9,3.6,12,p.u0,p.v0,p.u1,p.v1),r.reset(),i.reset().mat(A.METAL).hex("#1a1a1a").cyl(o,2-.15,l,1,1,.25,12,3).cyl(o,2+3.55,l,1,1,.25,12,3),i.reset(),t.light(o,2+1.8,l+2.5,re("#ff6a3a"),2.2,10,0,{pool:4.5,halo:2.2,haloI:.5})}let h=d=>{let p=o+d*5.5,x=5.5;for(let g=l-12;g>c+12;g-=4.2){let m=d>0?p:p-x,_=d>0?p+x:p,v=d>0?-Math.PI/2:Math.PI/2,y=$t.forRect({x0:m,z0:g-4,x1:_,z1:g},d>0?"w":"e");y.use(i).mat(A.F_BLANK).hex("#f0e8dc").box(0,It,-x,4,It+3.6,0,{top:!1}),i.mat(n.chance(.5)?A.G_SHOP:A.G_WOODSHOP,0,0,n.range(.5,1)).white().wall(.2,.01,3.8,.01,It,It+2.6,0,0,1,1),i.mat(A.ROOF_TILE_GREY).white().gableRoof(-.1,-x-.2,4.1,.4,It+3.6,1,!0,.2,3),i.mat(A.PAINT).hex(rs).box(-.05,It+2.6,-.1,4.05,It+3,.05),i.reset(),t.box(Math.min(m,_),0,g-4,Math.max(m,_),It+4.6,g);let S=Bt.kanban[Math.floor(n.next()*Bt.kanban.length)];r.reset(),y.use(r).mat(0,.9,0,.1).white().sign(2,It+2.62,.08,3.4,3.4/S.aspect>.4?.4:3.4/S.aspect,0,S),r.reset(),jn(t,y.wx(.3,.4),It+2,y.wz(.3,.4),.05+n.next()*.1,.8),y.light(t,2,It+2.2,1,re("#ffd8a8"),1.2,6,.05,{pool:2.4,halo:0})}};h(1),h(-1);for(let d=l-16;d>c+14;d-=20){i.reset().mat(A.METAL).hex("#3a3a3a"),i.beam(o-5.3,It+5.4,d,o+5.3,It+5.4,d,.15,.15);for(let p=-2;p<=2;p++)jn(t,o+p*1.8,It+4.3,d,.05,.9,"lantern")}sc(t,o,c,0,22,11,20),nc(t,o,f,0,34,28,9,{roof:A.ROOF_TILE_GREY,roofH:12,over:4.5,lit:!0,base:2.2}),i.reset().mat(A.METAL).hex("#4a4038").cyl(o,It,f+34,1.4,1.6,1.2,8,1),i.cyl(o,It+1.2,f+34,.4,.4,.8,6,0),i.hipRoof(o-1.2,f+32.8,o+1.2,f+35.2,It+2,.9,.3,1),t.box(o-1.6,0,f+32.4,o+1.6,2.6,f+35.6),A_(t,o-30,c-30,5,9);for(let d of[-1,1])Ts(t,o+d*12,f+30,1.8,.05);let u=(d,p)=>Math.abs(d-o)<16&&p>c-10||Math.abs(d-o)<44&&p>f-26&&p<c+8||Math.abs(d-(o-30))<10&&Math.abs(p-(c-30))<10||jl(e.rail,d,p)<12;for(let d=a.x0+4;d<a.x1-3;d+=9)for(let p=a.z0+4;p<a.z1-3;p+=9){let x=d+n.range(-3,3),g=p+n.range(-3,3);if(u(x,g)||n.chance(.35))continue;let m=n.next();m<.3?sn(t,x,g,"ginkgo",n.range(1.2,1.6),It):cf(t,x,g,n,m<.55?"pine":m<.75?"cherry":"broad")}for(let d=f+18;d<c-8;d+=16)for(let p of[-1,1])An(t,o+p*40,d,p>0?-Math.PI/2:Math.PI/2,"lantern",.05+n.next()*.1)}var rc=2.4,Ut=ie.y,Ee=ie.y-1.2,ae=ie.y+1.1,o0=76,Rt={x0:-9,x1:8,o0:7.6,o1:10.4};function hf(s,t){let e=s.rail.total;for(let n of s.stations){let i=Math.abs(t-n.s);if(i=Math.min(i,e-i),i<o0+2)return n}return null}function ff(s,t,e,n=1){let i=s.chunkAt(t,e);for(let r of i.roads)if(t>r.x0-n&&t<r.x1+n&&e>r.z0-n&&e<r.z1+n)return!0;return!1}function L_(s){let t=s.rail,e=t.pts,n=e.length,i=[],r=0,a=o=>{let l=e[o%n],c=e[(o+1)%n],f=c[0]-l[0],h=c[1]-l[1],u=Math.hypot(f,h);return[f/u,h/u]};for(;r<n;){let o=a(r),l=r+1,c=!!hf(s,r*t.step);for(;l<n;){let u=a(l);if(Math.abs(u[0]-o[0])+Math.abs(u[1]-o[1])>1e-4||!!hf(s,l*t.step)!==c||l-r>40)break;l++}let f=e[r],h=e[l%n];i.push({ax:f[0],az:f[1],bx:h[0],bz:h[1],dx:o[0],dz:o[1],s0:r*t.step,s1:l*t.step,station:c,straight:l-r>1||Math.abs(o[0])>.9999||Math.abs(o[1])>.9999}),r=l}return i}function l0(s,t){let e=t.mb,n=ie.half,i=L_(s);s.railRuns=i;for(let a of i){let o=-a.dz,l=a.dx,c=Math.hypot(a.bx-a.ax,a.bz-a.az),f=(m,_)=>[m===0?a.ax+o*_:a.bx+o*_,m===0?a.az+l*_:a.bz+l*_],h=a.straight?0:.05,u=a.ax-a.dx*h,d=a.az-a.dz*h,p=a.bx+a.dx*h,x=a.bz+a.dz*h,g=(m,_)=>[m===0?u+o*_:p+o*_,m===0?d+l*_:x+l*_];e.reset().white(),e.mat(A.CONCRETE).hex("#b4b0a8");for(let[m,_]of[[-n,-4.4],[4.4,n]]){let v=g(0,m),y=g(1,m),S=g(1,_),w=g(0,_);e.quad(v[0],Ut,v[1],w[0],Ut,w[1],S[0],Ut,S[1],y[0],Ut,y[1],0,0,1,c/4)}e.mat(A.RAIL_TRACK).white();for(let m of[-rc,rc]){let _=g(0,m-2),v=g(1,m-2),y=g(1,m+2),S=g(0,m+2);e.quad(_[0],Ut-.02,_[1],S[0],Ut-.02,S[1],y[0],Ut-.02,y[1],v[0],Ut-.02,v[1],0,a.s0/4,1,a.s0/4+c/4),e.mat(A.METAL).hex("#9aa0a6");for(let w of[-.533,.533]){let M=m+w,b=g(0,M-.035),L=g(1,M-.035),R=g(1,M+.035),I=g(0,M+.035);e.quad(b[0],Ut+.16,b[1],I[0],Ut+.16,I[1],R[0],Ut+.16,R[1],L[0],Ut+.16,L[1]),e.hex("#4a4440").quad(L[0],Ut,L[1],b[0],Ut,b[1],b[0],Ut+.16,b[1],L[0],Ut+.16,L[1]),e.quad(I[0],Ut,I[1],R[0],Ut,R[1],R[0],Ut+.16,R[1],I[0],Ut+.16,I[1]),e.hex("#9aa0a6")}e.mat(A.RAIL_TRACK).white()}e.mat(A.CONCRETE).hex("#a29e96");{let m=g(0,-n),_=g(1,-n),v=g(1,n),y=g(0,n);e.wall(_[0],_[1],m[0],m[1],Ee,Ut,0,0,c/4,.3),e.wall(y[0],y[1],v[0],v[1],Ee,Ut,0,0,c/4,.3),e.hex("#7e7a74").quad(m[0],Ee,m[1],_[0],Ee,_[1],v[0],Ee,v[1],y[0],Ee,y[1],0,0,c/4,3)}if(!a.station){e.mat(A.CONCRETE).hex("#bcb8b0");for(let m of[-1,1]){let _=m*n,v=m*(n-.3),y=g(0,_),S=g(1,_),w=g(1,v),M=g(0,v),b=Ut+1.2;m>0?(e.wall(y[0],y[1],S[0],S[1],Ut,b,0,0,c/4,.3),e.wall(w[0],w[1],M[0],M[1],Ut,b,0,0,c/4,.3)):(e.wall(S[0],S[1],y[0],y[1],Ut,b,0,0,c/4,.3),e.wall(M[0],M[1],w[0],w[1],Ut,b,0,0,c/4,.3)),e.quad(y[0],b,y[1],S[0],b,S[1],w[0],b,w[1],M[0],b,M[1]),t.seg(a.ax+o*m*(n-.15),a.az+l*m*(n-.15),a.bx+o*m*(n-.15),a.bz+l*m*(n-.15),Ee,b,.18)}}if(a.straight&&(Math.abs(a.dx)>.999||Math.abs(a.dz)>.999))t.box(Math.min(a.ax,a.bx)-Math.abs(o)*n,Ee,Math.min(a.az,a.bz)-Math.abs(l)*n,Math.max(a.ax,a.bx)+Math.abs(o)*n,Ut,Math.max(a.az,a.bz)+Math.abs(l)*n);else for(let m=0;m<=c;m+=1.6){let _=a.ax+a.dx*m,v=a.az+a.dz*m;for(let y=-n+1.2;y<=n-1.2+1e-6;y+=2.3){let S=_+o*y,w=v+l*y;t.box(S-1.25,Ee,w-1.25,S+1.25,Ut,w+1.25)}}}let r=s.rail;for(let a=0;a<r.total;a+=20){let o=hf(s,a),l=Math.floor(a/r.step),c=r.pts[l%r.pts.length],f=r.pts[(l+1)%r.pts.length],h=f[0]-c[0],u=f[1]-c[1],d=Math.hypot(h,u),p=h/d,x=u/d,g=-x,m=p,_=Math.atan2(-x,p);if(o||ff(s,c[0],c[1],1.5)||(e.at(c[0],0,c[1],_).mat(A.CONCRETE).hex("#aaa69e"),e.box(-.9,0,-1.2,.9,Ee-.9,1.2,{tile:4}),e.box(-1,Ee-.9,-ie.half+.5,1,Ee,ie.half-.5,{tile:4,bottom:!0}),e.reset(),new $t(c[0],c[1],_).box(t,-.9,-1,-1.2,.9,Ee,1.2)),Math.round(a/20)%2===0){e.at(c[0],0,c[1],_).mat(A.METAL).hex("#7a8088");let v=o?[-4.2,4.2]:[-(ie.half-.6),ie.half-.6];for(let y of v)e.box(-.12,Ut,y-.12,.12,Ut+6.2,y+.12);e.box(-.08,Ut+5.6,v[0],.08,Ut+5.8,v[1]),e.reset();for(let y of v)t.box(c[0]+g*y-.15,Ut,c[1]+m*y-.15,c[0]+g*y+.15,Ut+6.2,c[1]+m*y+.15)}}e.reset().mat(A.METAL).hex("#2a2a2a");for(let a of i){let o=-a.dz,l=a.dx;for(let c of[-rc,rc])e.beam(a.ax+o*c,Ut+5.3,a.az+l*c,a.bx+o*c,Ut+5.3,a.bz+l*c,.03,.03),e.beam(a.ax+o*c,Ut+5.75,a.az+l*c,a.bx+o*c,Ut+5.75,a.bz+l*c,.025,.025)}for(let a of s.stations)D_(s,t,a)}function D_(s,t,e){let n=t.mb,i=t.sb,r=e.dirx,a=e.dirz,o=Math.atan2(-a,r),l=new $t(e.x,e.z,o),c=(m=0)=>(n.at(e.x,m,e.z,o),n),f=(m,_,v,y,S,w,M=!0)=>{n.box(m,_,v,y,S,w),M&&l.box(t,m,_,v,y,S,w)},h=o0;c().white(),n.mat(A.CONCRETE).hex("#aaa69e");for(let m of[-1,1]){let _=m>0?7:-13,v=m>0?13:-7,y=m>0?Rt.o0:-Rt.o1,S=m>0?Rt.o1:-Rt.o0;f(-h,Ee,_,Rt.x0,Ut,v),f(Rt.x1,Ee,_,h,Ut,v),f(Rt.x0,Ee,_,Rt.x1,Ut,Math.min(y,S)===y?y:S),m>0?f(Rt.x0,Ee,Rt.o1,Rt.x1,Ut,13):f(Rt.x0,Ee,-Rt.o0,Rt.x1,Ut,-7)}n.mat(A.PLAZA).hex("#c8c6c0");for(let m of[-1,1]){let _=m>0?4:-11.6,v=m>0?11.6:-4,y=m>0?Rt.o0:-Rt.o1,S=m>0?Rt.o1:-Rt.o0;f(-h+4,Ut,_,Rt.x0,ae,v),f(Rt.x1,Ut,_,h-4,ae,v),f(Rt.x0,Ut,_,Rt.x1,ae,y),f(Rt.x0,Ut,S,Rt.x1,ae,v);let w=m>0?4.5:-4.8,M=m>0?4.8:-4.5;n.mat(A.TACTILE).hex("#f0c419").box(-h+4,ae,w,h-4,ae+.01,M,{sides:0}),n.mat(A.WHITE).hex("#e8e8e8").box(-h+4,ae,m>0?4:-4.15,h-4,ae+.01,m>0?4.15:-4,{sides:0}),n.mat(A.PLAZA).hex("#c8c6c0"),n.mat(A.F_BLANK).hex("#d8d4cc");let b=m>0?11.6:-12,L=m>0?12:-11.6;f(-h,Ut,b,h,ae+1.3,L),n.mat(A.METAL).hex("#9aa4ac");let R=m>0?Rt.o0:-Rt.o1,I=m>0?Rt.o1:-Rt.o0;f(Rt.x0,ae,R-.05,Rt.x1,ae+1.05,R+.05),f(Rt.x0,ae,I-.05,Rt.x1,ae+1.05,I+.05),f(Rt.x0-.1,ae,R,Rt.x0,ae+1.05,I);let N=.14,B=ae,C=Math.round((B-N)/.18);n.mat(A.CONCRETE).hex("#c4c0b8");for(let Y=0;Y<C;Y++){let X=Rt.x0+(Rt.x1-Rt.x0)*Y/C,tt=Rt.x0+(Rt.x1-Rt.x0)*(Y+1)/C,nt=N+(B-N)*Y/C,yt=N+(B-N)*(Y+1)/C;n.quad(X,nt,R,X,nt,I,X,yt,I,X,yt,R),n.flat(X,Math.min(R,I),tt,Math.max(R,I),yt,2)}n.hex("#a8a49c");for(let Y of[R,I])(Y===R?-1:1)<0?n.quad(Rt.x1,N,Y,Rt.x0,N,Y,Rt.x0,N+.3,Y,Rt.x1,B,Y):n.quad(Rt.x0,N,Y,Rt.x1,N,Y,Rt.x1,B,Y,Rt.x0,N+.3,Y);l.ramp(t,Rt.x0,R,Rt.x1,I,N,B,"+x"),n.mat(A.METAL).hex("#b8c0c6");for(let Y of[R+.08,I-.08])n.beam(Rt.x0,N+.95,Y,Rt.x1,B+.95,Y,.05,.05);n.mat(A.METAL).hex("#8a9298");let G=m>0?3.8:-12.2,q=m>0?12.2:-3.8;for(let Y=-60;Y<=60;Y+=12){if(Y>Rt.x0-1&&Y<Rt.x1+1)continue;let X=m*10.9;f(Y-.15,ae,X-.15,Y+.15,ae+3.6,X+.15)}n.mat(A.ROOF_METAL).hex("#9aa2a8").box(-62,ae+3.6,G,62,ae+3.85,q,{bottom:!0});for(let Y=-56;Y<=56;Y+=8)n.mat(A.WHITE,1.5,0,.05).hex("#f4f8ff").box(Y-1.4,ae+3.5,m*7.8-.1,Y+1.4,ae+3.58,m*7.8+.1,{bottom:!0}),Y%16===0&&l.light(t,Y,ae+3.4,m*7.8,re("#eef4ff"),2.2,11,.05,{pool:4.5,groundY:ae+.01,halo:.4,haloI:.4});let k=$n["station_"+e.id];if(k){i.at(e.x,0,e.z,o).mat(0,1.6,0,.05).white();for(let Y of[-40,-16,24,48])i.sign(Y,ae+2.35,m*8.9,2.4,.6,m>0?Math.PI:0,k,!0),n.mat(A.METAL).hex("#555"),n.box(Y-.9,ae+2.95,m*8.9-.02,Y-.88,ae+3.6,m*8.9+.02),n.box(Y+.88,ae+2.95,m*8.9-.02,Y+.9,ae+3.6,m*8.9+.02);i.reset()}n.mat(A.WOOD).hex("#8a6a4a");for(let Y of[-30,12,36])f(Y-1.2,ae,m*10.6-.25,Y+1.2,ae+.45,m*10.6+.25);n.mat(A.PAINT).hex("#d84030"),f(-50,ae,m*11-.4,-49,ae+1.85,m*11+.4),n.mat(A.WHITE,2.2,Mn).hex("#e8eef8").box(-49.9,ae+.9,m*11-.42,-49.1,ae+1.7,m*11+.42,{top:!1})}n.mat(A.F_BLANK).hex("#d0ccc4");for(let m=-36;m<=36;m+=6)for(let _ of[-9,0,9])_!==0&&m>Rt.x0-2&&m<Rt.x1+1||(c().mat(A.WHITE,1.5,0,0).hex("#f0f4ff").box(m-1.2,Ee-.06,_-.25,m+1.2,Ee-.02,_+.25,{bottom:!0,top:!1}),m%12===0&&_!==0&&l.light(t,m,Ee-.3,_,re("#eef2ff"),2,10,0,{pool:4.2,groundY:.16,halo:.35,haloI:.3}));c().mat(A.F_BLANK).hex("#e4e0d8"),f(-40,0,-13.4,40,Ee,-13),i.at(e.x,0,e.z,o).mat(0,1.4,0,0).white();for(let m=-34;m<=34;m+=5.5){let _=Bt.poster[Math.abs(Math.round(m*3+e.s))%Bt.poster.length];i.sign(m,1.2,-12.98,1.4,1.9,0,_)}i.reset(),c().mat(A.METAL).hex("#c8ccd0");for(let m of[-1,1])for(let _=0;_<6;_++){let v=m*(1.8+_*1.6);Math.abs(v)>12.4||(f(-14.5,.14,v-.2,-12.5,1.15,v+.2),n.mat(A.WHITE,2.4,Mn).hex(_%2?"#40ff80":"#ffffff").box(-12.75,1.15,v-.12,-12.5,1.2,v+.12),n.mat(A.METAL).hex("#c8ccd0"))}c().mat(A.CONCRETE).hex("#aaa69e");for(let m=-h+6;m<=h-6;m+=15)for(let _ of[-12.6,0,12.6]){if(Math.abs(_)>1&&m>Rt.x0-2.5&&m<Rt.x1+1)continue;let v=l.wx(m,_),y=l.wz(m,_);ff(s,v,y,.8)||f(m-.6,0,_-.6,m+.6,Ee,_+.6)}let u=$n["stationbig_"+e.id];u&&(i.at(e.x,0,e.z,o).mat(0,2.2,Mn,0).white(),i.sign(0,Ee+.2,13.06,16,16/u.aspect,Math.PI,u,!1),i.sign(0,Ee+.2,-13.06,16,16/u.aspect,0,u,!1),i.reset(),l.light(t,0,Ee+1.5,15.5,re("#c8ffd8"),2.2,14,0,{pool:6,halo:0,always:!0,poolI:.3}));let d=t.rng,p=(m,_)=>[l.wx(m,_),l.wz(m,_)],x=(m,_)=>{let[v,y]=p(m,_);return ff(s,v,y,2)?null:[v,y]};for(let[m,_]of[[-24,22],[24,22],[-24,40],[24,40],[-8,46],[10,46]]){let v=x(m,_);v&&(n.reset().mat(A.CONCRETE).hex("#8a8680").box(v[0]-1,.14,v[1]-1,v[0]+1,.55,v[1]+1),t.box(v[0]-1,0,v[1]-1,v[0]+1,.55,v[1]+1),sn(t,v[0],v[1],d.chance(.5)?"zelkova":"cherry",1.1,.55))}for(let[m,_]of[[-14,30],[14,30]]){let v=x(m,_);v&&An(t,v[0],v[1],o,"classic",.05)}for(let[m,_,v]of[[-6,26,0],[6,26,0],[0,36,Math.PI]]){let y=x(m,_);y&&Vn(n,y[0],y[1],o+v)}let g=x(-14,18);if(g){let[m,_]=g;n.reset().mat(A.STONE_PATH).hex("#9a968c").box(m-.8,.14,_-.5,m+.8,1.2,_+.5),n.at(m,1.2,_,o+Math.PI/2).mat(A.METAL).hex("#5a4a32"),n.blob(0,.45,0,.55,.32,.25,6,4,.05,3),n.blob(.55,.85,0,.2,.22,.18,6,4,.05,4),n.box(.6,.85,-.15,.85,.95,.15);for(let[v,y]of[[-.35,-.15],[-.35,.15],[.35,-.15],[.35,.15]])n.box(v-.05,0,y-.05,v+.05,.4,y+.05);n.reset(),t.box(m-.8,0,_-.5,m+.8,2.2,_+.5)}for(let m=-3;m<=3;m++){let _=x(m*2.5,14.5);_&&Xl(n,_[0],_[1])}}var Tt=.14,Ra=1,ac=class{constructor(t,e,n,i){this.city=t,this.scene=e,this.collision=n,this.mat=Gl(!1),this.matD=Gl(!0),this.matD2=Gl(!0,{doubleSide:!0}),this.signMat=Qh(i,!1),this.signMatD=Qh(i,!0),this.glowMat=tf(!0),this.glowMatS=tf(!1),this.near=new Map,this.queue=[],this.lights=[],this.signals=[],this.crossings=[],this.nearRadius=230,this.group=new Qe,e.add(this.group),this.inRiverBand=(r,a,o,l)=>l>560&&a<1040&&o>-1220}async buildStatic(t){let e=this.city,n=e.chunkGrid,i=4,r=Math.ceil(n.nx/i),a=Math.ceil(n.nz/i),o=0,l=r*a;for(let c of e.buildings)for(let f of c.cols)this.collision.addStatic(f);for(let c of e.blocks)this.collision.addStatic({t:0,x0:c.x0,y0:-5,z0:c.z0,x1:c.x1,y1:Tt,z1:c.z1,m:9});for(let c=0;c<a;c++)for(let f=0;f<r;f++){let h=new Ui(65536),u=new Ui(8192);for(let d=c*i;d<Math.min(n.nz,(c+1)*i);d++)for(let p=f*i;p<Math.min(n.nx,(f+1)*i);p++){let x=e.chunks[d*n.nx+p];this.chunkStatic(x,h,u)}this.addMesh(h,this.mat,!0,!0,this.group),this.addMesh(u,this.signMat,!1,!1,this.group,!0),o++,t&&t(o/l),o%3===0&&await new Promise(d=>setTimeout(d,0))}{let c=new Ui(65536),f=new Ui(4096),h=new Ma,u=new Sa(c,f,h,new Le(99));for(let d of e.specials)r0(d,u,e);if(l0(e,u),this.riverStatic(c),this.outerCity(c),this.addMesh(c,this.mat,!0,!0,this.group),this.addMesh(f,this.signMat,!1,!1,this.group,!0),!h.empty){let d=new pe(h.toGeometry(),this.glowMatS);d.frustumCulled=!1,d.renderOrder=2,this.group.add(d)}for(let d of u.cols)this.collision.addStatic(d);this.staticLights=u.lights}}addMesh(t,e,n,i,r,a=!1){if(t.empty)return null;let o=new pe(t.toGeometry(),e);return o.castShadow=n,o.receiveShadow=i,o.matrixAutoUpdate=!1,o.updateMatrix(),a&&o.layers.enable(Ra),r.add(o),o}chunkStatic(t,e,n){let i=this.city,r=this.inRiverBand(t.x0,t.z0,t.x1,t.z1)?Dd:0;for(let a of t.edges)this.roadEdge(e,n,a,r);for(let a of t.nodes)this.roadNode(e,n,a,r);for(let a of t.bridges)this.bridgeStatic(e,a);for(let a of t.blocks)this.blockGround(e,a,r);for(let a of t.lots)a.b&&(Jd(a.b,e),$d(a.b,n,e))}roadEdge(t,e,n,i){let r=n.road,a=n.a,o=n.b,l=r.kind==="alley",c=l?r.c%7>3?A.STONE_PATH:A.ASPHALT_LIGHT:A.ASPHALT,f=yn|i;t.reset().white().mat(c,0,f);let h,u;if(r.axis==="x"){if(h=Math.min(a.x,o.x)+(Math.min(a.x,o.x)===a.x?a.wx:o.wx)/2,u=Math.max(a.x,o.x)-(Math.max(a.x,o.x)===a.x?a.wx:o.wx)/2,u<=h)return;t.flat(h,r.c-r.w/2,u,r.c+r.w/2,0,8)}else{if(h=Math.min(a.z,o.z)+(Math.min(a.z,o.z)===a.z?a.wz:o.wz)/2,u=Math.max(a.z,o.z)-(Math.max(a.z,o.z)===a.z?a.wz:o.wz)/2,u<=h)return;t.flat(r.c-r.w/2,h,r.c+r.w/2,u,0,8)}n.s0=h,n.s1=u;let d=.012,p=(g,m,_,v,y)=>{t.hex(y),r.axis==="x"?t.flat(g,r.c+_,m,r.c+v,d,4):t.flat(r.c+_,g,r.c+v,m,d,4)},x=(g,m,_,v=5,y=5)=>{for(let S=h+2;S<u-2;S+=v+y)p(S,Math.min(S+v,u-2),g-m/2,g+m/2,_)};if(t.mat(A.WHITE,0,f),r.kind==="arterial"){t.mat(A.CONCRETE,0,f).hex("#b8b4ac");let g=h+6.5,m=u-6.5;m>g&&r.w>=20&&(r.axis==="x"?t.box(g,0,r.c-1,m,.2,r.c+1,{topLayer:A.GRASS}):t.box(r.c-1,0,g,r.c+1,.2,m,{topLayer:A.GRASS}),r.axis==="x"?this.collision.addStatic({t:0,x0:g,y0:0,z0:r.c-1,x1:m,y1:.2,z1:r.c+1,m:0}):this.collision.addStatic({t:0,x0:r.c-1,y0:0,z0:g,x1:r.c+1,y1:.2,z1:m,m:0})),t.mat(A.WHITE,0,f);let _=r.w/2;r.w>=20?(x(4.6,.15,"#e8e8e4"),x(-4.6,.15,"#e8e8e4"),x(8.1,.15,"#e8e8e4"),x(-8.1,.15,"#e8e8e4")):x(0,.15,"#e8e8e4"),p(h+1,u-1,_-.5,_-.35,"#e8e8e4"),p(h+1,u-1,-_+.35,-_+.5,"#e8e8e4")}else r.kind==="street"?(Tn(r.id,3)<.3?p(h+1,u-1,-.08,.08,"#e8c23a"):x(0,.15,"#e8e8e4"),p(h+1,u-1,r.w/2-.45,r.w/2-.3,"#e8e8e4"),p(h+1,u-1,-r.w/2+.3,-r.w/2+.45,"#e8e8e4")):r.kind==="lane"&&(Tn(r.id,9)<.25&&(p(h+1,u-1,r.w/2-1,r.w/2-.15,"#4a8a4a"),p(h+1,u-1,-r.w/2+.15,-r.w/2+1,"#4a8a4a")),p(h+1,u-1,r.w/2-1.05,r.w/2-.92,"#e8e8e4"),p(h+1,u-1,-r.w/2+.92,-r.w/2+1.05,"#e8e8e4"));for(let[g,m,_]of[[r.axis==="x"?a.x<o.x?a:o:a.z<o.z?a:o,1,h],[r.axis==="x"?a.x<o.x?o:a:a.z<o.z?o:a,-1,u]]){if(l)continue;if(g.signal||g.major&&r.kind!=="lane"){let y=_+m*1,S=_+m*5;t.mat(A.WHITE,0,f);for(let I=-r.w/2+.5;I<r.w/2-.4;I+=.9)p(Math.min(y,S),Math.max(y,S),I,I+.45,"#ececea");let w=_+m*6.5,M=r.axis==="x"?m===1?-1:1:m===1?1:-1,b=r.axis==="x"?(m===1?1:-1)*-1:(m===1?-1:1)*-1,L=b>0?.2:-r.w/2+.5,R=b>0?r.w/2-.5:-.2;p(Math.min(w,w+m*.45),Math.max(w,w+m*.45),L,R,"#ececea"),this.crossings.push({n:g,road:r,s:(y+S)/2,axis:r.axis})}else if(r.kind==="lane"&&g.roads.some(y=>y!==r&&(y.kind==="street"||y.kind==="arterial"||y.axis!==r.axis))){let y=_+m*1.5;t.mat(A.WHITE,0,f),p(Math.min(y,y+m*.4),Math.max(y,y+m*.4),-r.w/2+.3,r.w/2-.3,"#ececea");let S=$n.roadtext_\u6B62\u307E\u308C;if(S&&Tn(g.id,r.id)<.8){e.reset().white().mat(0,0,yn);let w=_+m*4.2,M=3.2,b=Math.min(1.4,r.w*.3);if(r.axis==="x"){let L=w-M/2,R=w+M/2;m===1?e.quad(R,d+.002,r.c-b/2,R,d+.002,r.c+b/2,L,d+.002,r.c+b/2,L,d+.002,r.c-b/2,S.u0,S.v0,S.u1,S.v1):e.quad(L,d+.002,r.c+b/2,L,d+.002,r.c-b/2,R,d+.002,r.c-b/2,R,d+.002,r.c+b/2,S.u0,S.v0,S.u1,S.v1)}else{let L=w-M/2,R=w+M/2;m===1?e.quad(r.c-b/2,d+.002,L,r.c+b/2,d+.002,L,r.c+b/2,d+.002,R,r.c-b/2,d+.002,R,S.u0,S.v0,S.u1,S.v1):e.quad(r.c+b/2,d+.002,R,r.c-b/2,d+.002,R,r.c-b/2,d+.002,L,r.c+b/2,d+.002,L,S.u0,S.v0,S.u1,S.v1)}}}}}roadNode(t,e,n,i){if(n.wx<=0||n.wz<=0)return;let r=yn|i;if(t.reset().white().mat(n.roads.every(a=>a.kind==="alley")?A.ASPHALT_LIGHT:A.ASPHALT,0,r),t.flat(n.x-n.wx/2,n.z-n.wz/2,n.x+n.wx/2,n.z+n.wz/2,0,8),n.scramble){t.mat(A.WHITE,0,r).hex("#ececea");let a=n.wx/2-1.5,o=n.wz/2-1.5;for(let l of[1,-1]){let c=Math.hypot(a*2,o*2),f=Math.atan2(o*2*l,a*2),h=Math.cos(f),u=Math.sin(f);for(let d=-2;d<=2;d+=.9){let p=-u*d,x=h*d,g=n.x-h*c/2+p,m=n.z-u*c/2+x,_=n.x+h*c/2+p,v=n.z+u*c/2+x,y=-u*.22,S=h*.22;t.quad(g-y,.013,m-S,_-y,.013,v-S,_+y,.013,v+S,g+y,.013,m+S)}}}}bridgeStatic(t,e){let n=e.road;t.reset().white().mat(A.ASPHALT,0,yn),e.axis==="x"?(t.flat(e.a0,n.z0,e.a1,n.z1,.004,8),t.mat(A.CONCRETE).hex("#a8a49c").box(e.a0,-1.4,n.z0-.6,e.a1,-.01,n.z1+.6,{top:!1,bottom:!0}),t.box(e.a0,0,n.z0-.6,e.a1,.9,n.z0),t.box(e.a0,0,n.z1,e.a1,.9,n.z1+.6),this.collision.addStatic({t:0,x0:e.a0,y0:0,z0:n.z0-.6,x1:e.a1,y1:.9,z1:n.z0,m:0}),this.collision.addStatic({t:0,x0:e.a0,y0:0,z0:n.z1,x1:e.a1,y1:.9,z1:n.z1+.6,m:0})):(t.flat(n.x0,e.a0,n.x1,e.a1,.004,8),t.mat(A.CONCRETE).hex("#a8a49c").box(n.x0-.6,-1.4,e.a0,n.x1+.6,-.01,e.a1,{top:!1,bottom:!0}),t.box(n.x0-.6,0,e.a0,n.x0,.9,e.a1),t.box(n.x1,0,e.a0,n.x1+.6,.9,e.a1),this.collision.addStatic({t:0,x0:n.x0-.6,y0:0,z0:e.a0,x1:n.x0,y1:.9,z1:e.a1,m:0}),this.collision.addStatic({t:0,x0:n.x1,y0:0,z0:e.a0,x1:n.x1+.6,y1:.9,z1:e.a1,m:0}))}blockGround(t,e,n){let i=yn|n,{x0:r,z0:a,x1:o,z1:l}=e,c=e.sw;t.reset().white();let f=e.dtype,h=this.city.stations.some(p=>Math.hypot(p.x-(r+o)/2,p.z-(a+l)/2)<160),u=A.CONCRETE_DARK;e.type==="park"?u=e.special==="asakusa"?A.STONE_PATH:A.GRASS:e.type==="temple"?u=A.GRAVEL:e.type==="pocketpark"?u=A.DIRT:h||f==="towers"||f==="upscale"||f==="office"?u=A.PLAZA:(f==="residential"||f==="oldtown")&&(u=A.GRAVEL);let d=f==="upscale"||h?A.SIDEWALK_RED:A.SIDEWALK;t.mat(d,0,i),c.n>0&&t.flat(r,a,o,a+c.n,Tt,3),c.s>0&&t.flat(r,l-c.s,o,l,Tt,3),c.w>0&&t.flat(r,a+c.n,r+c.w,l-c.s,Tt,3),c.e>0&&t.flat(o-c.e,a+c.n,o,l-c.s,Tt,3),t.mat(u,0,i),t.flat(r+c.w,a+c.n,o-c.e,l-c.s,Tt,(u===A.GRASS,4)),t.mat(A.CONCRETE,0,n).hex("#b0aca4"),t.wallT(o,a,r,a,0,Tt,2,2),t.wallT(o,l,o,a,0,Tt,2,2),t.wallT(r,l,o,l,0,Tt,2,2),t.wallT(r,a,r,l,0,Tt,2,2),t.white()}riverStatic(t){let n=this.city.river.pts,i=ge.half,r=(a,o)=>{let l=n[Math.max(0,a-1)],c=n[Math.min(n.length-1,a+1)],f=c[0]-l[0],h=c[1]-l[1],u=Math.hypot(f,h)||1;return[n[a][0]-h/u*o,n[a][1]+f/u*o]};t.reset().white();for(let a=0;a<n.length-1;a++){let o=r(a,i),l=r(a+1,i),c=r(a,-i),f=r(a+1,-i);t.mat(A.CONCRETE_DARK).hex("#a29e96"),t.quad(l[0],Tt,l[1],o[0],Tt,o[1],o[0],ge.bed,o[1],l[0],ge.bed,l[1],0,1,1,0),t.quad(c[0],Tt,c[1],f[0],Tt,f[1],f[0],ge.bed,f[1],c[0],ge.bed,c[1],0,1,1,0),t.mat(A.DIRT).hex("#5a5048"),t.quad(c[0],ge.bed,c[1],f[0],ge.bed,f[1],l[0],ge.bed,l[1],o[0],ge.bed,o[1],0,0,1,1);let h=r(a,i+.5),u=r(a+1,i+.5),d=r(a,-i-.5),p=r(a+1,-i-.5);t.mat(A.CONCRETE).hex("#c8c4bc"),t.quad(o[0],Tt+.01,o[1],l[0],Tt+.01,l[1],u[0],Tt+.01,u[1],h[0],Tt+.01,h[1],0,0,1,1),t.quad(d[0],Tt+.01,d[1],p[0],Tt+.01,p[1],f[0],Tt+.01,f[1],c[0],Tt+.01,c[1],0,0,1,1)}t.mat(A.CONCRETE_DARK).hex("#9a968e").wall(ne.coastX,1210,ne.coastX,-1210,-4,Tt,0,-1,600,1),t.mat(A.CONCRETE).hex("#c0bcb4").flat(ne.coastX-.6,-1210,ne.coastX,1210,Tt+.02,4)}outerCity(t){let e=new Le(31337);t.reset();let n=[A.F_TILE_WHITE,A.F_TILE_BEIGE,A.F_TILE_GREY,A.F_OFFICE_PUNCH,A.F_APT_BALCONY,A.F_GLASS_BLUE,A.F_TILE_BROWN,A.F_OFFICE_RIBBON,A.F_APT_PLAIN],i=(a,o,l,c)=>{t.white().mat(A.ASPHALT,0,yn).flat(a,o,l,c,-.01,8)},r=(a,o,l,c)=>{i(a,o,l,c);let f=46;for(let h=a;h<l-f/2;h+=f)for(let u=o;u<c-f/2;u+=f){let d=Math.max(Math.max(-1200-h,h-1e3,0),Math.max(-1200-u,u-1200,0)),p=e.int(2,4);for(let x=0;x<p;x++){let g=e.range(12,22),m=e.range(12,22),_=h+4+e.range(0,f-g-8),v=u+4+e.range(0,f-m-8),y=e.chance(.08)?e.range(60,160):e.range(8,40)*(1+Math.max(0,1-d/2500)),S=e.pick(n);t.hex(e.pick(["#ffffff","#f0ece4","#e4e8ec","#f4ece0"])),t.mat(S,0,0,e.range(.3,1));let w=Math.max(1,Math.round(g/3.4)),M=y/3.4;t.wall(_+g,v,_,v,0,y,0,0,w/4,M/4),t.wall(_+g,v+m,_+g,v,0,y,0,0,w/4,M/4),t.wall(_,v+m,_+g,v+m,0,y,0,0,w/4,M/4),t.wall(_,v,_,v+m,0,y,0,0,w/4,M/4),t.mat(A.ROOF_CONCRETE).white().flat(_,v,_+g,v+m,y,6),y>70&&(this.outerAviation=this.outerAviation||[],this.outerAviation.push([_+g/2,y+2,v+m/2]))}}};r(-3e3,-3e3,-1215,3e3),r(-1215,-3e3,1e3,-1215),r(-1215,1215,1e3,3e3),r(2600,-2400,3400,2400)}update(t,e,n=6){let i=this.city,r=i.chunkGrid,a=this.nearRadius,o=new Set,l=xe(Math.floor((t-a-r.x0)/r.C),0,r.nx-1),c=xe(Math.floor((t+a-r.x0)/r.C),0,r.nx-1),f=xe(Math.floor((e-a-r.z0)/r.C),0,r.nz-1),h=xe(Math.floor((e+a-r.z0)/r.C),0,r.nz-1),u=[];for(let x=f;x<=h;x++)for(let g=l;g<=c;g++){let m=i.chunks[x*r.nx+g],_=Math.max(m.x0,Math.min(t,m.x1)),v=Math.max(m.z0,Math.min(e,m.z1)),y=Math.hypot(_-t,v-e);y<a&&(o.add(m.id),this.near.has(m.id)||u.push([y,m]))}for(let[x,g]of this.near){if(o.has(x))continue;let m=i.chunks[x],_=Math.max(m.x0,Math.min(t,m.x1)),v=Math.max(m.z0,Math.min(e,m.z1));Math.hypot(_-t,v-e)>a+40&&this.unload(x,g)}u.sort((x,g)=>x[0]-g[0]);let d=performance.now(),p=0;for(let[,x]of u){if(p>0&&performance.now()-d>n)break;this.load(x),p++}return u.length-p}loadAround(t,e){for(;this.update(t,e,1e9)>0;);}load(t){let e=new Ui(16384),n=new Ui(2048),i=new Ma,r=new Le(t.id*7919+13),a=new Sa(e,n,i,r);a.signals=[],a.chunk=t;let o=this.city;for(let p of t.lots)p.b&&jd(p.b,a);a.rng=r;for(let p of t.blocks)this.blockDetail(p,a);for(let p of t.nodes)this.nodeDetail(p,a);for(let p of t.bridges)this.bridgeDetail(p,a);this.inRiverBand(t.x0,t.z0,t.x1,t.z1)&&this.riverDetail(t,a);for(let p of o.specials);let l=new Qe,c=[],f=this.addMesh(e,this.matD,!0,!0,l);f&&c.push(f);let h=this.addMesh(n,this.signMatD,!1,!1,l,!0);if(h&&c.push(h),!i.empty){let p=new pe(i.toGeometry(),this.glowMat);p.renderOrder=2,p.layers.enable(Ra),l.add(p),c.push(p)}this.group.add(l);let u=this.collision.addChunk(t.id,a.cols),d={group:l,meshes:c,lights:a.lights,signals:a.signals,handle:u};this.near.set(t.id,d),this.dirtyLights=!0}unload(t,e){this.group.remove(e.group);for(let n of e.meshes)n.geometry.dispose();this.collision.removeChunk(t),this.near.delete(t),this.dirtyLights=!0}activeLights(){if(this.dirtyLights){this.lights=[],this.signals=[];for(let t of this.near.values()){for(let e of t.lights)this.lights.push(e);for(let e of t.signals)this.signals.push(e)}if(this.staticLights)for(let t of this.staticLights)this.lights.push(t);this.dirtyLights=!1,this.lightsVersion=(this.lightsVersion||0)+1}return this.lights}blockDetail(t,e){let n=this.city,i=new Le(t.seed);e.rng=i;let r=fi[t.dtype]||fi.residential;if(t.type==="pocketpark")return this.pocketPark(t,e,i);if(t.type!=="urban")return;let a=[{k:"n",ax:"x",a0:t.x0,a1:t.x1,edge:t.z0,inward:1},{k:"s",ax:"x",a0:t.x0,a1:t.x1,edge:t.z1,inward:-1},{k:"w",ax:"z",a0:t.z0,a1:t.z1,edge:t.x0,inward:1},{k:"e",ax:"z",a0:t.z0,a1:t.z1,edge:t.x1,inward:-1}],o=r.lamps;for(let l of a){let c=t.edges[l.k],f=t.sw[l.k],h=l.a1-l.a0,u=(x,g)=>l.ax==="x"?[x,l.edge+l.inward*g]:[l.edge+l.inward*g,x],d=l.k==="n"?Math.PI:l.k==="s"?0:l.k==="w"?-Math.PI/2:Math.PI/2,p=()=>i.range(.02,.35);if(c.kind==="arterial"||c.kind==="street"&&f>0){let x=c.kind==="arterial"?26:24,g=.7;for(let m=l.a0+8+i.range(0,6);m<l.a1-6;m+=x){let[_,v]=u(m,g);pi(n,_,v)<ge.half+2||(An(e,_,v,d,o==="pole"||o==="lantern"?"modern":o,p()),e.box(_-.15,0,v-.15,_+.15,6,v+.15))}if(r.trees>.1&&f>=3){let m=t.dtype==="upscale"?"zelkova":i.chance(.25)?"ginkgo":i.chance(.3)?"cherry":"zelkova";for(let _=l.a0+14;_<l.a1-8;_+=i.range(9,13)){if(!i.chance(r.trees))continue;let[v,y]=u(_,Math.min(1.4,f*.35));pi(n,v,y)<ge.half+2||(e.mb.reset().mat(A.CONCRETE).hex("#8a8680").box(v-.7,Tt,y-.7,v+.7,Tt+.12,y+.7),sn(e,v,y,m,i.range(.85,1.1),Tt))}}if(c.kind==="arterial"&&f>=4){for(let m=l.a0+12;m<l.a1-12;m+=40){let _=Math.min(m+i.range(14,26),l.a1-12);if(i.chance(.5))continue;let[v,y]=u(m,.25),[S,w]=u(_,.25);pi(n,(v+S)/2,(y+w)/2)<ge.half+4||(Ud(e.mb,v,y,S,w),e.seg(v,y,S,w,0,.9,.08))}if(i.chance(.25)){let[m,_]=u(l.a0+h*i.range(.3,.7),f*.55);kd(e,m,_,d+Math.PI)}if(i.chance(.15)){let[m,_]=u(l.a0+h*i.range(.2,.8),f-.8);zd(e,m,_,d)}if(i.chance(.2)){let[m,_]=u(l.a0+h*i.range(.2,.8),f-.6);Bd(e.mb,m,_,d)}}for(let m of[l.a0+3,l.a1-3])if(!i.chance(.5))for(let _=0;_<3;_++){let[v,y]=u(m+(m<l.a0+5?_:-_)*1.2,.35);Xl(e.mb,v,y)}if((t.dtype==="neon"||t.dtype==="mixed")&&f>=3&&i.chance(.4)){let m=l.a0+h*i.range(.2,.6);for(let _=0;_<i.int(3,9);_++){let[v,y]=u(m+_*.65,f-.9);bs(e.mb,v,y,d+Math.PI/2+i.range(-.15,.15),i.pick(["#c0c4c8","#2a2a2a","#c83030","#3050a0","#e8e8e0","#e8c020"]))}}}else if(c.kind==="lane"||c.kind==="street"&&f===0){let x=Tn(Math.round(l.edge),77)<.5;if((l.k==="n"||l.k==="w")===x){let g=[];for(let m=l.a0+4+i.range(0,4);m<l.a1-3;m+=i.range(22,30)){let[_,v]=u(m,.35);if(pi(n,_,v)<ge.half+1.5)continue;let y=l.ax==="x"?0:Math.PI/2;g.push(Nd(e,_,v,y,i.chance(.3))),e.box(_-.2,0,v-.2,_+.2,9,v+.2),t.dtype==="oldtown"&&i.chance(.5)?jn(e,_+(l.ax==="z"?l.inward*.3:0),3.2,v+(l.ax==="x"?l.inward*.3:0),p(),.9):An(e,_,v,d,"pole",p())}for(let m=0;m<g.length-1;m++)for(let _=0;_<4;_++)ur(e.mb,g[m][_],g[m+1][_],.45+_*.05)}if(t.dtype==="oldtown"&&o==="lantern"&&i.chance(.6))for(let g=l.a0+10;g<l.a1-6;g+=18){let[m,_]=u(g,.4);An(e,m,_,d,"lantern",p())}}else if(c.kind==="alley"&&(t.dtype==="entertainment"||t.dtype==="neon"||t.dtype==="oldtown")&&(l.k==="n"||l.k==="w")){for(let v=l.a0+3;v<l.a1-2;v+=2.2){let[y,S]=u(v,-c.w/2);jn(e,y,3.4+Math.sin(v*.7)*.15,S,p()*.6,.75)}let[x,g]=u(l.a0+2,-c.w/2),[m,_]=u(l.a1-2,-c.w/2);ur(e.mb,{x,y:4.1,z:g},{x:m,y:4.1,z:_},.3,.02)}if(i.chance(t.dtype==="residential"?.45:.3)&&h>14){let x=l.a0+i.range(5,h-5),g=f+.85,[m,_]=u(x,g);if(pi(n,m,_)>ge.half+3&&!this.blockedByBuilding(m,_,t)&&(is(e,m,_,d,i.int(1,3)),i.chance(.6))){let[v,y]=u(x+(i.chance(.5)?2:-2),g-.3);ql(e.mb,v,y,d)}}}}blockedByBuilding(t,e,n){for(let i of n.lots){let r=i.b;if(!(!r||!r.shells.length)){for(let a of r.shells)if(t>a.x0-.9&&t<a.x1+.9&&e>a.z0-.9&&e<a.z1+.9)return!0}}return!1}pocketPark(t,e,n){let i=e.mb,r={x0:t.x0+t.sw.w+.3,z0:t.z0+t.sw.n+.3,x1:t.x1-t.sw.e-.3,z1:t.z1-t.sw.s-.3};i.reset().white().mat(A.GRASS,0,yn).flat(r.x0+2,r.z0+2,r.x1-2,r.z1-2,Tt+.02,4);let a=(r.x0+r.x1)/2,o=(r.z0+r.z1)/2;i.mat(A.PAINT).hex("#e8a020"),i.box(a-1.2,Tt,o-.6,a-.2,Tt+2,o+.6),i.hex("#3a8ae8").quad(a-.2,Tt+2,o-.5,a-.2,Tt+2,o+.5,a+2.5,Tt+.3,o+.5,a+2.5,Tt+.3,o-.5),e.box(a-1.2,0,o-.6,a-.2,Tt+2,o+.6),i.mat(A.METAL).hex("#d84a3a");let l=a-5,c=o+4;i.beam(l-2,Tt,c,l-1.5,Tt+2.4,c,.08,.08).beam(l+2,Tt,c,l+1.5,Tt+2.4,c,.08,.08),i.beam(l-1.5,Tt+2.4,c,l+1.5,Tt+2.4,c,.08,.08),i.hex("#333").box(l-1,Tt+.45,c-.2,l-.4,Tt+.5,c+.2).box(l+.4,Tt+.45,c-.2,l+1,Tt+.5,c+.2),i.mat(A.DIRT).hex("#d8c8a0").box(a+3,Tt,o-5,a+6,Tt+.2,o-2,{tile:2}),i.reset();for(let f=0;f<6;f++){let h=n.chance(.5)?n.range(r.x0+1,r.x0+3):n.range(r.x1-3,r.x1-1),u=n.range(r.z0+1,r.z1-1);sn(e,h,u,n.pick(["cherry","zelkova","ginkgo","cherry"]),n.range(.8,1.1),Tt)}Vn(i,a,r.z0+3,0),Vn(i,a+3,r.z1-3,Math.PI),An(e,a-6,o-4,0,"classic",.1),An(e,a+6,o+4,Math.PI,"classic",.15),is(e,r.x0+.9,o,Math.PI/2,2),i.mat(A.F_BLANK).hex("#d8d0c0").box(r.x1-4,Tt,r.z0+1,r.x1-1,Tt+2.6,r.z0+3.5),i.mat(A.ROOF_TILE_GREY).hex("#ffffff").hipRoof(r.x1-4,r.z0+1,r.x1-1,r.z0+3.5,Tt+2.6,.8,.3),i.reset(),e.box(r.x1-4,0,r.z0+1,r.x1-1,3.4,r.z0+3.5)}nodeDetail(t,e){let n=e.rng;if(t.signal){let i=t.wx/2+1.2,r=t.wz/2+1.2,a=[[-i,-r],[i,-r],[i,r],[-i,r]];if(a.forEach(([o,l],c)=>{let f=t.x+o,h=t.z+l;if(di(this.city,f,h)<1)return;let u=e.mb;u.reset().mat(A.METAL).hex("#8a9096").cyl(f,0,h,.1,.09,5.8,6,1),e.box(f-.12,0,h-.12,f+.12,5.8,h+.12);let d=c%2===0,p=c===0||c===3?1:-1,x,g,m;d?(x=0,g=-Math.sign(l)*4.5,m=o<0?-Math.PI/2:Math.PI/2):(x=-Math.sign(o)*4.5,g=0,m=l<0?Math.PI:0);let _=f+x,v=h+g;u.beam(f,5.6,h,_,5.6,v,.1,.1),u.at(_,5.25,v,m).mat(A.METAL).hex("#3a3e44").box(-1,0,-.18,1,.5,0),u.hex("#111").box(-1.2,.48,-.25,1.2,.52,.05);for(let S of[-.65,0,.65])u.hex("#1a1a1a").cyl(S,.25,0,.17,.17,.01,8,0);u.reset(),e.signals.push({kind:"car",x:_,y:5.5,z:v,yaw:m,node:t,axis:d?"x":"z"});let y=d?l<0?0:Math.PI:o<0?Math.PI/2:-Math.PI/2;if(u.at(f,2.6,h,y).mat(A.METAL).hex("#3a3e44").box(-.2,0,.1,.2,.8,.35),u.reset(),e.signals.push({kind:"ped",x:f,y:2.6,z:h,yaw:y,node:t,axis:d?"z":"x"}),n.chance(.5)){let S=$n["plaque_"+this.city.districtAt(t.x,t.z).id];S&&(e.sb.at(f,0,h,m+Math.PI).mat(0,.3,0,1).white().sign(0,4.2,.12,1.1,.42,0,S,!0,!1),e.sb.reset())}}),t.major)for(let[o,l]of a){let c=t.x+o*1.05,f=t.z+l*1.05;e.mb.reset().mat(A.TACTILE).hex("#ffffff").flat(c-.9,f-.9,c+.9,f+.9,Tt+.005,.6)}}else if(t.roads.length>=2&&t.roads.every(i=>i.kind==="lane"||i.kind==="alley"||i.kind==="street")){if(n.chance(.55)&&t.wx>0&&t.wz>0){let i=n.sign(),r=n.sign(),a=t.x+i*(t.wx/2+.4),o=t.z+r*(t.wz/2+.4);di(this.city,a,o)>1&&(Fd(e,a,o,Math.atan2(-i,-r)),e.box(a-.1,0,o-.1,a+.1,3,o+.1))}if(n.chance(.3)&&t.wx>0){let i=t.x-t.wx/2-.5,r=t.z+t.wz/2+.5;di(this.city,i,r)>1&&Od(e,i,r,n.pick([0,Math.PI/2]),n.int(0,5))}}if(t.scramble)for(let[i,r]of[[-1,-1],[1,-1],[1,1],[-1,1]])An(e,t.x+i*(t.wx/2+2.5),t.z+r*(t.wz/2+2.5),Math.atan2(-i,-r),"modern",.05)}bridgeDetail(t,e){let n=t.road,i=e.mb,r=t.a1-t.a0;for(let a of[-1,1])for(let o=t.a0+3;o<t.a1-2;o+=Math.max(8,r/3)){let l=t.axis==="x"?o:n.c+a*(n.w/2+.3),c=t.axis==="x"?n.c+a*(n.w/2+.3):o,f=t.axis==="x"?a<0?0:Math.PI:a<0?Math.PI/2:-Math.PI/2;An(e,l,c,f,"classic",.1+e.rng.next()*.1)}if(i.reset().mat(A.METAL).hex("#4a5a6a"),t.axis==="x")for(let a of[n.z0-.3,n.z1+.3])i.box(t.a0,.9,a-.04,t.a1,1.25,a+.04);else for(let a of[n.x0-.3,n.x1+.3])i.box(a-.04,.9,t.a0,a+.04,1.25,t.a1)}riverDetail(t,e){let n=this.city,i=n.river.pts,r=new Le(t.id*31+5);e.rng=r;let a=ge.half,o=(u,d)=>u>=t.x0&&u<t.x1&&d>=t.z0&&d<t.z1,l=(u,d)=>n.bridges.some(p=>u>p.x0-1&&u<p.x1+1&&d>p.z0-1&&d<p.z1+1),c=(u,d)=>{let p=i[Math.max(0,u-1)],x=i[Math.min(i.length-1,u+1)],g=x[0]-p[0],m=x[1]-p[1],_=Math.hypot(g,m)||1;return[i[u][0]-m/_*d,i[u][1]+g/_*d,g/_,m/_]},f=e.mb,h={1:null,"-1":null};for(let u=0;u<i.length-1;u++)for(let d of[1,-1]){let p=c(u,d*(a+.25)),x=c(u+1,d*(a+.25)),g=(p[0]+x[0])/2,m=(p[1]+x[1])/2;if(o(g,m)){if(l(g,m)){h[d]=null;continue}if(f.reset().mat(A.METAL).hex("#5a6a5a"),f.beam(p[0],Tt+1.05,p[1],x[0],Tt+1.05,x[1],.06,.06),f.beam(p[0],Tt+.55,p[1],x[0],Tt+.55,x[1],.04,.04),f.at(p[0],Tt,p[1],0).cyl(0,0,0,.05,.05,1.1,4,1),f.reset(),e.seg(p[0],p[1],x[0],x[1],-5,Tt+1.1,.08),u%2===0){let _=c(u,d*(a+3.2));if(o(_[0],_[1])&&!l(_[0],_[1])&&!this.nearRoad(_[0],_[1]))if(u%4===0)sn(e,_[0],_[1],"cherry",r.range(1,1.3),Tt);else{f.reset().mat(A.WOOD).hex("#6a4a30").at(_[0],Tt,_[1],0).cbox(0,0,0,.14,2.6,.14),f.reset();let v={x:_[0],y:Tt+2.5,z:_[1]};jn(e,_[0],Tt+1.9,_[1],r.range(.05,.25),.9,"bonbori"),h[d]&&Math.hypot(h[d].x-v.x,h[d].z-v.z)<30&&ur(f,h[d],v,.4,.02),h[d]=v,e.box(_[0]-.1,0,_[1]-.1,_[0]+.1,2.6,_[1]+.1)}}}}}nearRoad(t,e){let n=this.city.chunkAt(t,e);for(let i of n.roads)if(t>i.x0-1.5&&t<i.x1+1.5&&e>i.z0-1.5&&e<i.z1+1.5)return!0;return!1}};function N_(s="#0c1a20"){let t={...Vt,uDeep:{value:new ft(s).convertSRGBToLinear()},uSunDirW:{value:new U(0,1,0)},uSunColW:{value:new ft(1,1,1)},uSkyCol:{value:new ft(.3,.4,.6)}};return new me({uniforms:t,side:un,vertexShader:`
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
      }`})}function c0(s,t){let e=N_("#0e1c22"),n=s.river.pts,i=[],r=[],a=ge.half+.2;for(let h=0;h<n.length;h++){let u=n[Math.max(0,h-1)],d=n[Math.min(n.length-1,h+1)],p=d[0]-u[0],x=d[1]-u[1],g=Math.hypot(p,x)||1;if(i.push(n[h][0]-x/g*a,ge.water,n[h][1]+p/g*a),i.push(n[h][0]+x/g*a,ge.water,n[h][1]-p/g*a),h>0){let m=h*2;r.push(m-2,m,m-1,m-1,m,m+1)}}let o=new we;o.setAttribute("position",new jt(i,3)),o.setIndex(r),o.computeBoundingSphere();let l=new pe(o,e);t.add(l);let c=new Ci(9e3,12e3,1,1);c.rotateX(-Math.PI/2),c.translate(ne.coastX+4500,-1.2,0);let f=new pe(c,e);return t.add(f),{mat:e,river:l,bay:f}}function h0(s,t,e){let n=[],i=[],r=[],a=[],o=0;for(let d of s.buildings)for(let p of d.screens||[]){let x=p.F,g=.25,m=p.x-p.w/2,_=p.x+p.w/2,v=p.y0,y=p.y0+p.h,S=[[m,v],[_,v],[_,y],[m,y]],w=Math.random();for(let[M,b]of S)n.push(x.wx(M,g),x.oy+b,x.wz(M,g)),i.push(M===m?0:1,b===v?0:1),r.push(w,p.w/p.h);a.push(o,o+1,o+2,o,o+2,o+3),o+=4}if(!o)return null;let l=new we;l.setAttribute("position",new jt(n,3)),l.setAttribute("uv",new jt(i,2)),l.setAttribute("aSeed",new jt(r,2)),l.setIndex(a),l.computeBoundingSphere();let c=[...Bt.billboard||[],...Bt.poster||[]].slice(0,32),f=c.map(d=>new de(d.u0,d.v0,d.u1,d.v1));for(;f.length<32;)f.push(f[f.length%Math.max(1,c.length)]||new de(0,0,1,1));let h=new me({uniforms:{uAtlas:{value:e},uRects:{value:f},uTime:Vt.uTime,uNight:Vt.uNight,uFogColor:Vt.uFogColor,uFogDensity:Vt.uFogDensity},vertexShader:`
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
      }`,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),u=new pe(l,h);return u.layers.enable(1),t.add(u),u}var F_=`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;
  }`,O_=`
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
  }`,Ca=class{constructor(t){this.uniforms={uSunDir:{value:new U(0,1,0)},uMoonDir:{value:new U(0,-1,0)},uZenith:{value:new ft},uHorizon:{value:new ft},uGround:{value:new ft},uSunCol:{value:new ft},uGlowCol:{value:new ft},uCityGlow:{value:new ft("#4a3448")},uNightS:{value:0},uCloud:{value:.3},uOvercast:{value:0},uTime:Vt.uTime,uMoonPhase:{value:.6},uFuji:{value:1}};let e=new me({uniforms:this.uniforms,vertexShader:F_,fragmentShader:O_,side:on,depthWrite:!1,depthTest:!0,fog:!1});this.mesh=new pe(new ms(5e3,48,24),e),this.mesh.frustumCulled=!1,this.mesh.renderOrder=-10,this.mesh.layers.enableAll(),t.add(this.mesh)}follow(t){this.mesh.position.copy(t.position)}},zt=s=>new ft(s).convertSRGBToLinear(),oc=[{e:-18,zen:zt("#04060e"),hor:zt("#141626"),sun:zt("#000000"),glow:zt("#000000"),hemiS:zt("#1a2238"),hemiG:zt("#0a0a0e"),fog:zt("#0d0f1a")},{e:-8,zen:zt("#0a1028"),hor:zt("#2a2440"),sun:zt("#3a2a40"),glow:zt("#3a2038"),hemiS:zt("#22304e"),hemiG:zt("#100e14"),fog:zt("#1a1a2c")},{e:-2,zen:zt("#1c2a58"),hor:zt("#80607e"),sun:zt("#ff8a5a"),glow:zt("#d87a64"),hemiS:zt("#4a5a8a"),hemiG:zt("#2a1e22"),fog:zt("#5a4466")},{e:3,zen:zt("#3a5a9a"),hor:zt("#f0b494"),sun:zt("#ffa060"),glow:zt("#f0a070"),hemiS:zt("#8a94b4"),hemiG:zt("#4a3a30"),fog:zt("#a8949a")},{e:12,zen:zt("#4a7ac0"),hor:zt("#e8d0b8"),sun:zt("#ffe0b0"),glow:zt("#ffd0a0"),hemiS:zt("#b8c4dc"),hemiG:zt("#6a6050"),fog:zt("#c8ccd4")},{e:35,zen:zt("#3a72c8"),hor:zt("#c4d8ec"),sun:zt("#fff4e4"),glow:zt("#fff0d8"),hemiS:zt("#c8d2e2"),hemiG:zt("#7a7466"),fog:zt("#b8c8dc")},{e:90,zen:zt("#2c68c8"),hor:zt("#bcd4ee"),sun:zt("#ffffff"),glow:zt("#fff8ec"),hemiS:zt("#ccd6e6"),hemiG:zt("#80786a"),fog:zt("#b4c6dc")}];function U_(s,t){let e=0;for(;e<oc.length-2&&s>oc[e+1].e;)e++;let n=oc[e],i=oc[e+1],r=xe((s-n.e)/(i.e-n.e),0,1);for(let a of["zen","hor","sun","glow","hemiS","hemiG","fog"])t[a].copy(n[a]).lerp(i[a],r);return t}var lc=class{constructor(){this.hours=20.5,this.speed=1/60,this.paused=!1,this.sunDir=new U,this.moonDir=new U,this.pal={zen:new ft,hor:new ft,sun:new ft,glow:new ft,hemiS:new ft,hemiG:new ft,fog:new ft},this.day=0}update(t){this.paused||(this.hours+=t*this.speed,this.hours>=24&&(this.hours-=24,this.day++));let e=this.hours,n=(e-5.33)/13.33*Math.PI;this.sunDir.set(Math.cos(n),Math.sin(n)*.86,Math.sin(Math.max(0,Math.min(Math.PI,n)))*.42+.08).normalize();let i=n+Math.PI+.35;this.moonDir.set(Math.cos(i)*.9,Math.sin(i)*.75,.35).normalize(),this.elev=Math.asin(this.sunDir.y)*180/Math.PI,U_(this.elev,this.pal),this.night=Ss(6,-7,this.elev),this.lamps=Ss(10,-9,this.elev);let r;e>=17||e<.5?r=.95:e<4.5?r=nn(.95,.42,Ss(.5,3,e)):r=nn(.42,.75,Ss(4.5,6.5,e)),this.occ=r}label(){let t=Math.floor(this.hours),e=Math.floor((this.hours-t)*60);return String(t).padStart(2,"0")+":"+String(e).padStart(2,"0")}},cc=class{constructor(t){this.hemi=new qr(16777215,4473924,1),t.add(this.hemi),this.sun=new Jr(16777215,1),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048);let e=this.sun.shadow.camera;e.left=-110,e.right=110,e.top=110,e.bottom=-110,e.near=10,e.far=900,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.6,t.add(this.sun),t.add(this.sun.target),this.fogColor=new ft}update(t,e,n,i,r,a){let o=t.pal,l=e.overcast,c=1-t.night,f=t.sunDir.y<.02,h=f?t.moonDir:t.sunDir,u=600;this.sun.position.set(r.x+h.x*u,r.y+Math.max(.08,h.y)*u,r.z+h.z*u),this.sun.target.position.copy(r);let d=f?.22*Ss(0,.25,t.moonDir.y)*(1-l*.85):3.2*Ss(-.02,.12,t.sunDir.y)*(1-l*.75);this.sun.intensity=d,f?this.sun.color.set("#9fb4ff").convertSRGBToLinear():this.sun.color.copy(o.sun),this.sun.castShadow=d>.05&&this.shadowsEnabled!==!1;let p=new ft(.32,.34,.38);this.hemi.color.copy(o.hemiS).lerp(p,l*.6*c),this.hemi.groundColor.copy(o.hemiG),this.hemi.intensity=nn(.55,1.55,c)*(1-l*.25),this.fogColor.copy(o.fog);let x=new ft(.32,.34,.37).multiplyScalar(nn(.12,1,c));this.fogColor.lerp(x,l*.7),t.night>0&&this.fogColor.lerp(new ft("#2a2236").convertSRGBToLinear(),t.night*.45),i.fog.color.copy(this.fogColor),i.fog.density=nn(.0011,.0034,l)*(1+e.mist*1.5)*nn(1.15,1,c),Vt.uFogColor.value.copy(this.fogColor),Vt.uFogDensity.value=i.fog.density;let g=n.uniforms;g.uSunDir.value.copy(t.sunDir),g.uMoonDir.value.copy(t.moonDir),g.uZenith.value.copy(o.zen).lerp(new ft(.2,.22,.25).multiplyScalar(nn(.08,1,c)),l*.85),g.uHorizon.value.copy(o.hor).lerp(this.fogColor,.35+l*.6),g.uGround.value.copy(this.fogColor).multiplyScalar(.6),g.uSunCol.value.copy(o.sun),g.uGlowCol.value.copy(o.glow),g.uNightS.value=t.night,g.uCloud.value=e.clouds,g.uOvercast.value=l,g.uFuji.value=1-e.mist,Vt.uNight.value=Math.max(t.night,l*.35*c+0),Vt.uLamps.value=Math.min(1,t.lamps+l*.45),Vt.uOcc.value=t.occ,a.toneMappingExposure=nn(1.05,.95,c)*(1+l*.15*c)}};var hc={clear:{clouds:.15,overcast:0,rain:0,mist:0},cloudy:{clouds:.75,overcast:.35,rain:0,mist:.15},rain:{clouds:1,overcast:.85,rain:.75,mist:.35},storm:{clouds:1,overcast:1,rain:1,mist:.5},mist:{clouds:.5,overcast:.5,rain:0,mist:1},drizzle:{clouds:.9,overcast:.6,rain:.3,mist:.3}},f0=Object.keys(hc),fc=class{constructor(t){this.rng=new Le(Date.now()&65535),this.state="drizzle",this.target={...hc[this.state]},Object.assign(this,{clouds:this.target.clouds,overcast:this.target.overcast,rain:this.target.rain,mist:this.target.mist}),this.wet=.8,this.timer=240,this.auto=!0;let e=9e3,n=new Float32Array(e*2*3),i=new Float32Array(e*2),r=new Le(5);for(let f=0;f<e;f++){let h=r.range(-30,30),u=r.range(0,30),d=r.range(-30,30);n.set([h,u,d,h,u,d],f*6),i[f*2]=0,i[f*2+1]=1}let a=new we;a.setAttribute("position",new Ne(n,3)),a.setAttribute("aEnd",new Ne(i,1)),this.rainMat=new me({uniforms:{uTime:Vt.uTime,uCam:{value:new U},uRainI:{value:0},uNight:Vt.uNight,uWind:Vt.uWind,uCol:{value:new ft}},vertexShader:`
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
        void main(){ gl_FragColor = vec4(uCol * (vA * 0.65 + 0.04) * uRainI, 1.0); }`,transparent:!0,depthWrite:!1,blending:Pi}),this.rainMesh=new Ur(a,this.rainMat),this.rainMesh.frustumCulled=!1,this.rainMesh.renderOrder=5,t.add(this.rainMesh);let o=700,l=new Float32Array(o*3);for(let f=0;f<o;f++)l.set([r.range(-25,25),r.range(0,14),r.range(-25,25)],f*3);let c=new we;c.setAttribute("position",new Ne(l,3)),this.petalMat=new me({uniforms:{uTime:Vt.uTime,uCam:{value:new U},uAmt:{value:0},uPx:{value:1}},vertexShader:`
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
        }`}),this.petals=new zr(c,this.petalMat),this.petals.frustumCulled=!1,t.add(this.petals),this.lightning=0,this.flash=0}set(t,e=!1){hc[t]&&(this.state=t,this.target={...hc[t]},e&&Object.assign(this,{clouds:this.target.clouds,overcast:this.target.overcast,rain:this.target.rain,mist:this.target.mist}),this.timer=this.rng.range(200,520))}update(t,e,n,i,r){if(this.auto&&(this.timer-=t,this.timer<=0)){let o=(this.rng.weighted,null),l={clear:["cloudy","clear","mist"],cloudy:["rain","clear","drizzle","cloudy"],rain:["drizzle","storm","cloudy"],storm:["rain"],mist:["clear","cloudy"],drizzle:["rain","cloudy","clear"]}[this.state];this.set(l[Math.floor(this.rng.next()*l.length)])}let a=1-Math.exp(-t/25);for(let o of["clouds","overcast","rain","mist"])this[o]=nn(this[o],this.target[o],a);this.rain>.05?this.wet=Math.min(1,this.wet+t*this.rain*.05):this.wet=Math.max(0,this.wet-t*(n.night>.5?.0012:.004)),Vt.uRain.value=this.rain,Vt.uWet.value=xe(this.wet,0,1),Vt.uWind.value=.3+this.overcast*.5+(this.state==="storm"?.6:0),this.rainMat.uniforms.uCam.value.copy(e.position),this.rainMat.uniforms.uRainI.value=z_(this.rain),this.rainMat.uniforms.uCol.value.setRGB(.55,.6,.68).multiplyScalar(nn(1.1,.45,n.night)),this.rainMesh.visible=this.rain>.02,this.petalMat.uniforms.uCam.value.copy(e.position),this.petalMat.uniforms.uAmt.value=i*(1-this.rain*.7),this.petalMat.uniforms.uPx.value=r,this.petals.visible=i>.02,this.flash=Math.max(0,this.flash-t*4),this.state==="storm"&&this.rain>.8&&this.rng.chance(t*.05)&&(this.flash=1,this.thunderAt=1.5+this.rng.next()*4)}};function z_(s){return s=xe(s,0,1),s*s*(3-2*s)}var xr={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var Dn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},B_=new gs(-1,1,1,-1,0,1),uf=class extends we{constructor(){super(),this.setAttribute("position",new jt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new jt([0,2,0,0,2,0],2))}},k_=new uf,as=class{constructor(t){this._mesh=new pe(k_,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,B_)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var _r=class extends Dn{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof me?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Ni.clone(t.uniforms),this.material=new me({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new as(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Ia=class extends Dn{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){let i=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}},uc=class extends Dn{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var dc=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let n=t.getSize(new Lt);this._width=n.width,this._height=n.height,e=new Fe(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Ge}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new _r(xr),this.copyPass.material.blending=Ii,this.timer=new $r}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let e=this.renderer.getRenderTarget(),n=!1;for(let i=0,r=this.passes.length;i<r;i++){let a=this.passes[i];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),a.needsSwap){if(n){let o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}Ia!==void 0&&(a instanceof Ia?n=!0:a instanceof uc&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new Lt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var pc=class extends Dn{constructor(t,e,n=null,i=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new ft}render(t,e,n){let i=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=i}};var u0={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new ft(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var vr=class s extends Dn{constructor(t,e=1,n,i){super(),this.strength=e,this.radius=n,this.threshold=i,this.resolution=t!==void 0?new Lt(t.x,t.y):new Lt(256,256),this.clearColor=new ft(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Fe(r,a,{type:Ge,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let f=0;f<this.nMips;f++){let h=new Fe(r,a,{type:Ge,depthBuffer:!1});h.texture.name="UnrealBloomPass.h"+f,h.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(h);let u=new Fe(r,a,{type:Ge,depthBuffer:!1});u.texture.name="UnrealBloomPass.v"+f,u.texture.generateMipmaps=!1,this.renderTargetsVertical.push(u),r=Math.round(r/2),a=Math.round(a/2)}let o=u0;this.highPassUniforms=Ni.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new me({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let f=0;f<this.nMips;f++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[f])),this.separableBlurMaterials[f].uniforms.invSize.value=new Lt(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new U(1,1,1),new U(1,1,1),new U(1,1,1),new U(1,1,1),new U(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Ni.clone(xr.uniforms),this.blendMaterial=new me({uniforms:this.copyUniforms,vertexShader:xr.vertexShader,fragmentShader:xr.fragmentShader,premultipliedAlpha:!0,blending:Pi,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new ft,this._oldClearAlpha=1,this._basic=new Ti,this._fsQuad=new as(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),i=Math.round(e/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new Lt(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(t,e,n,i,r){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this._fsQuad.render(t),o=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=a}_getSeparableBlurMaterial(t){let e=[],n=t/3;for(let a=0;a<t;a++)e.push(.39894*Math.exp(-.5*a*a/(n*n))/n);let i=[],r=[];for(let a=1;a<t;a+=2){let o=e[a],l=a+1<t?e[a+1]:0,c=o+l;i.push((a*o+(a+1)*l)/c),r.push(c)}return new me({defines:{KERNEL_PAIRS:i.length},uniforms:{colorTexture:{value:null},invSize:{value:new Lt(.5,.5)},direction:{value:new Lt(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:i},gaussianWeights:{value:r}},vertexShader:`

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

				}`})}_getCompositeMaterial(t){return new me({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};vr.BlurDirectionX=new Lt(1,0);vr.BlurDirectionY=new Lt(0,1);var Pa={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var mc=class extends Dn{constructor(){super(),this.isOutputPass=!0,this.uniforms=Ni.clone(Pa.uniforms),this.material=new Js({name:Pa.name,uniforms:this.uniforms,vertexShader:Pa.vertexShader,fragmentShader:Pa.fragmentShader}),this._fsQuad=new as(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},Jt.getTransfer(this._outputColorSpace)===ce&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Qr?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===ta?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===ea?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===_s?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===ia?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===sa?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===na&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var G_={uniforms:{tDiffuse:{value:null},uTime:{value:0},uVignette:{value:.32},uGrain:{value:.035},uSat:{value:1.08},uCA:{value:.0012},uTint:{value:new U(1,1,1)},uWetLens:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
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
    }`},gc=class{constructor(t){let e=new Pl({canvas:t,antialias:!1,powerPreference:"high-performance",stencil:!1});e.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),e.setSize(window.innerWidth,window.innerHeight,!1),e.outputColorSpace=ke,e.toneMapping=_s,e.toneMappingExposure=1,e.shadowMap.enabled=!0,e.shadowMap.type=Ho,e.localClippingEnabled=!1,this.r=e,this.quality={scale:1,reflections:!0,shadows:!0,bloom:!0,lights:10,reflScale:.5},this.reflPlane=new Pn(new U(0,1,0),-.18),this.reflCam=new je,this.reflCam.layers.set(Ra),this.reflRT=new Fe(16,16,{type:Ge,samples:0}),this.reflRT.texture.generateMipmaps=!1,this.dummyRefl=new Ai(new Uint8Array([10,12,18,255]),1,1),this.dummyRefl.needsUpdate=!0,Vt.uRefl.value=this.dummyRefl,this.lights=[],this.lightScale=1.5}init(t,e){this.scene=t,this.camera=e;let n=this.r.getDrawingBufferSize(new Lt),i=new Fe(n.x,n.y,{type:Ge,samples:4});this.composer=new dc(this.r,i),this.renderPass=new pc(t,e),this.composer.addPass(this.renderPass),this.bloom=new vr(new Lt(n.x/2,n.y/2),.45,.38,.9),this.composer.addPass(this.bloom),this.grade=new _r(G_),this.composer.addPass(this.grade),this.composer.addPass(new mc);for(let r=0;r<12;r++){let a=new Kr(16777215,0,10,2);a.castShadow=!1,t.add(a),this.lights.push(a)}this.resize()}resize(){let t=window.innerWidth,e=window.innerHeight;this.r.setPixelRatio(Math.min(window.devicePixelRatio||1,2)*this.quality.scale),this.r.setSize(t,e,!1);let n=this.r.getDrawingBufferSize(new Lt);this.composer&&(this.composer.setPixelRatio(1),this.composer.setSize(n.x,n.y),this.bloom.setSize(n.x/2,n.y/2)),this.reflRT.setSize(Math.max(16,Math.floor(n.x*this.quality.reflScale)),Math.max(16,Math.floor(n.y*this.quality.reflScale))),this.camera&&(this.camera.aspect=t/e,this.camera.updateProjectionMatrix())}updateLights(t,e,n,i){let r=this.quality.lights,a=e.position.x,o=e.position.z,l=[];if(n>.05&&r>0)for(let c of t){if(!c.always&&c.thr>i)continue;let f=c.x-a,h=c.z-o,u=f*f+h*h;if(u>8100)continue;let d=u/(c.i*c.range);if(l.length<r)l.push([d,c]),l.length===r&&l.sort((p,x)=>p[0]-x[0]);else if(d<l[r-1][0]){let p=r-1;for(;p>0&&l[p-1][0]>d;)l[p]=l[p-1],p--;l[p]=[d,c]}}for(let c=0;c<this.lights.length;c++){let f=this.lights[c],h=l[c];if(!h||c>=r){f.intensity=0,f.visible=!1;continue}let u=h[1];f.visible=!0,f.position.set(u.x,u.y-.15,u.z),f.color.setRGB(u.r,u.g,u.b);let d=u.always?Math.max(.35,n):n;f.intensity=u.i*this.lightScale*d,f.distance=u.range*1.5,f.decay=2}}renderReflection(t){if(!this.quality.reflections){Vt.uReflOn.value=0;return}let e=this.camera,n=this.reflCam;n.copy(e,!1),n.layers.set(Ra);let i=0;n.position.set(e.position.x,2*i-e.position.y,e.position.z);let r=new U;e.getWorldDirection(r);let a=e.position.clone().add(r);a.y=2*i-a.y;let o=new U(0,1,0).applyQuaternion(e.quaternion);o.y=-o.y,n.up.copy(o),n.lookAt(a),n.far=900,n.updateProjectionMatrix(),n.updateMatrixWorld();let l=Vt.uReflMat.value;l.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),l.multiply(n.projectionMatrix).multiply(n.matrixWorldInverse);let c=this.r;Vt.uRefl.value=this.dummyRefl,Vt.uReflOn.value=0;let f=this.scene.fog;c.clippingPlanes=[this.reflPlane];let h=c.shadowMap.autoUpdate;c.shadowMap.autoUpdate=!1,c.setRenderTarget(this.reflRT),c.clear(),c.render(this.scene,n),c.setRenderTarget(null),c.shadowMap.autoUpdate=h,c.clippingPlanes=[],this.scene.fog=f,Vt.uRefl.value=this.reflRT.texture,Vt.uReflOn.value=1}render(t){this.grade.uniforms.uTime.value+=t,this.bloom.enabled=this.quality.bloom,this.r.shadowMap.enabled=this.quality.shadows,this.composer.render(t)}};var H_=.32,xc=1.75,d0=.5,La=2.4,p0=6.2,V_=9;function mi(s,t,e,n,i=-t/2){let r=new $i(s,t,e);r.translate(0,i,0);let a=new pe(r,new oi({color:n,roughness:.85}));return a.castShadow=!0,a}function W_(s={}){let t=new Qe,e=new Qe;e.position.y=.95,t.add(e);let n=s.jacket||"#2a2f3a",i=s.pants||"#22252c",r=s.skin||"#e0b896",a=s.hair||"#1a1412",o=s.shoes||"#e8e8e8",l=new Qe;e.add(l);let c=mi(.42,.56,.24,n,.28);l.add(c);let f=mi(.34,.1,.12,n,.05);f.position.set(0,.52,-.12),l.add(f);let h=mi(.1,.08,.1,r,.04);h.position.y=.56,l.add(h);let u=new Qe;u.position.y=.62,l.add(u),u.add(mi(.22,.25,.24,r,.125));let d=mi(.24,.12,.26,a,.06);d.position.y=.2,u.add(d);let p=mi(.24,.16,.06,a,.08);p.position.set(0,.08,-.11),u.add(p);let x=(b,L,R,I,N,B)=>{let C=new Qe;C.position.set(b,L,0);let G=mi(I,R/2,I,N);C.add(G);let q=new Qe;q.position.y=-R/2,C.add(q),q.add(mi(I*.9,R/2,I*.9,N));let k=mi(I*(B===o?1.05:.8),.1,B===o?I*1.9:I*.8,B,-.05);return k.position.set(0,-R/2,B===o?I*.4:0),q.add(k),{g:C,low:q}},g=x(-.27,.52,.62,.11,n,r),m=x(.27,.52,.62,.11,n,r);l.add(g.g,m.g);let _=x(-.11,0,.88,.15,i,o),v=x(.11,0,.88,.15,i,o);e.add(_.g,v.g);let y=mi(.32,.38,.14,s.bag||"#3a4a3a",.19);y.position.set(0,.1,-.19),l.add(y);let S=new Qe,w=new pe(new ms(.55,10,4,0,Math.PI*2,0,Math.PI*.42),new oi({color:"#e8f0f4",transparent:!0,opacity:.32,roughness:.1,side:un,depthWrite:!1}));w.position.y=.55;let M=new pe(new Wr(.008,.008,.95,4),new oi({color:"#dddddd"}));return M.position.y=.1,S.add(w,M),S.position.set(.04,-.05,.12),m.low.add(S),S.visible=!1,{root:t,hips:e,torso:l,head:u,armL:g,armR:m,legL:_,legR:v,umb:S}}var _c=class{constructor(t,e,n){this.col=e,this.input=n,this.pos=new U(-578,.14,236),this.vel=new U,this.vy=0,this.grounded=!0,this.facing=0,this.yaw=Math.PI*.75,this.pitch=-.12,this.dist=4.2,this.fp=!1,this.phase=0,this.speed=0,this.char=W_(),t.add(this.char.root),this.camPos=new U,this.camDist=this.dist,this.inWater=0,this.umbrella="auto",this.stepEvent=0,this.noclip=!1}teleport(t,e){this.pos.set(t,0,e),this.pos.y=this.col.groundAt(t,e,200),this.pos.y>30&&(this.pos.y=this.col.groundAt(t,e,1)),this.vy=0,this.vel.set(0,0,0)}update(t,e,n){let i=this.input,r=i.consumeLook();this.yaw-=r.x*i.sens,this.pitch=xe(this.pitch-r.y*i.sens*(i.invertY?-1:1),-1.35,1.2),this.dist=xe(this.dist+i.consumeZoom()*.004,1.6,14),i.pressed("KeyV")&&(this.fp=!this.fp),i.pressed("KeyU")&&(this.umbrella=this.umbrella==="auto"?"off":this.umbrella==="off"?"on":"auto");let a=i.moveVec(),o=i.down("ShiftLeft")||i.down("ShiftRight")||i.gpRun,l=o&&i.down("ControlLeft"),c=a.len>.01?(l?V_:o?p0:La)*Math.min(1,a.len):0,f=-Math.sin(this.yaw),h=-Math.cos(this.yaw),u=-h,d=f,p=0,x=0;a.len>.01&&(p=(f*a.y+u*a.x)/a.len,x=(h*a.y+d*a.x)/a.len);let g=this.inWater>0?.45:1,m=this.grounded?12:3;if(this.vel.x=nn(this.vel.x,p*c*g,1-Math.exp(-m*t)),this.vel.z=nn(this.vel.z,x*c*g,1-Math.exp(-m*t)),a.len>.01){let S=Math.atan2(p,x)-this.facing;S=Math.atan2(Math.sin(S),Math.cos(S)),this.facing+=S*(1-Math.exp(-12*t))}i.pressed("Space")&&(this.grounded||this.inWater>0)&&(this.inWater>0&&this.tryClimbOut()||this.grounded&&(this.vy=5.2,this.grounded=!1));let _=Math.max(1,Math.ceil(Math.hypot(this.vel.x,this.vel.z)*t/.25)),v=t/_;for(let y=0;y<_;y++)this.step(v);this.speed=Math.hypot(this.vel.x,this.vel.z),this.animate(t,n),this.updateCamera(t,e)}step(t){let e=this.col,n=this.pos,i=n.x,r=n.z;n.x+=this.vel.x*t,n.z+=this.vel.z*t,this.noclip||(e.pushOut(n,n.y,xc,H_,d0),n.y<-1&&!e.inRiver(n.x,n.z)&&(e.inRiver(n.x,r)?n.z=r:e.inRiver(i,n.z)?n.x=i:(n.x=i,n.z=r)));let a=e.groundAt(n.x,n.z,n.y+d0);if(this.grounded&&(a>=n.y-.6?(n.y=a,this.vy=0):this.grounded=!1),!this.grounded){if(this.vy-=18*t,n.y+=this.vy*t,this.vy>0){let o=e.ceilingAt(n.x,n.z,n.y+xc-.3);n.y+xc>o&&(n.y=o-xc,this.vy=0)}n.y<=a&&(n.y=a,this.vy=0,this.grounded=!0,this.landed=!0)}this.inWater=e.inRiver(n.x,n.z)&&n.y<ge.water?1:0,n.y<-20&&this.teleport(-578,236)}tryClimbOut(){let t=this.pos;for(let e=0;e<Math.PI*2;e+=Math.PI/8)for(let n of[1.2,2,2.8]){let i=t.x+Math.sin(e)*n,r=t.z+Math.cos(e)*n;if(!this.col.inRiver(i,r))return t.x=i+Math.sin(e)*.6,t.z=r+Math.cos(e)*.6,t.y=this.col.groundAt(t.x,t.z,2),this.vy=0,this.grounded=!0,!0}return!1}animate(t,e){let n=this.char;n.root.position.copy(this.pos),this.inWater&&(n.root.position.y=this.pos.y),n.root.rotation.y=this.facing;let i=this.speed,r=xe((i-La)/(p0-La),0,1),a=this.phase;this.phase+=t*(i>.1?nn(7.5,11,r)*Math.min(1,i/La)*.9:0),Math.floor(a/Math.PI)!==Math.floor(this.phase/Math.PI)&&this.grounded&&i>.3&&this.stepEvent++;let o=xe(i/La,0,1)*nn(.55,.95,r),l=Math.sin(this.phase),c=!this.grounded;n.legL.g.rotation.x=c?-.6:l*o,n.legR.g.rotation.x=c?.3:-l*o,n.legL.low.rotation.x=c?.9:Math.max(0,-Math.cos(this.phase))*o*1.3,n.legR.low.rotation.x=c?.4:Math.max(0,Math.cos(this.phase))*o*1.3;let f=this.umbrella==="on"||this.umbrella==="auto"&&e>.15;n.umb.visible=f,n.armL.g.rotation.x=c?-2.4:-l*o*.9,n.armL.low.rotation.x=-.25-r*.9,f?(n.armR.g.rotation.x=-.9,n.armR.low.rotation.x=-.65,n.armR.g.rotation.z=.15):(n.armR.g.rotation.x=c?-2.4:l*o*.9,n.armR.low.rotation.x=-.25-r*.9,n.armR.g.rotation.z=0),n.umb.rotation.x=f?1.55:0,n.torso.rotation.x=r*.22,n.hips.position.y=.95+(i>.1?Math.abs(Math.cos(this.phase))*.05*o:Math.sin(performance.now()*.002)*.006),n.root.visible=!this.fp}updateCamera(t,e){let n=this.pos;if(this.fp){e.position.set(n.x,n.y+1.62+Math.sin(this.phase*2)*.03*Math.min(1,this.speed/3),n.z),e.rotation.set(this.pitch,this.yaw,0,"YXZ");return}let i=new U(n.x,n.y+1.55,n.z),r=Math.cos(this.yaw)*.35,a=-Math.sin(this.yaw)*.35;i.x+=r,i.z+=a;let o=Math.cos(this.pitch),l=new U(Math.sin(this.yaw)*o,-Math.sin(this.pitch),Math.cos(this.yaw)*o),c=this.col.ray(i.x,i.y,i.z,l.x,l.y,l.z,this.dist+.3)-.3;c=Math.max(.4,c),this.camDist=c<this.camDist?c:nn(this.camDist,c,1-Math.exp(-4*t)),e.position.copy(i).addScaledVector(l,this.camDist),e.rotation.set(this.pitch,this.yaw,0,"YXZ"),this.char.root.visible=this.camDist>.7}},vc=class{constructor(t){this.keys=new Set,this.justPressed=new Set,this.lookX=0,this.lookY=0,this.zoom=0,this.sens=.0022,this.invertY=!1,this.locked=!1,this.enabled=!0,this.gpRun=!1,this.gpMove={x:0,y:0},addEventListener("keydown",e=>{this.enabled&&(this.keys.has(e.code)||this.justPressed.add(e.code),this.keys.add(e.code),["Space","ArrowUp","ArrowDown","Tab"].includes(e.code)&&e.preventDefault())}),addEventListener("keyup",e=>this.keys.delete(e.code)),addEventListener("blur",()=>this.keys.clear()),t.addEventListener("mousedown",()=>{this.enabled&&!this.locked&&t.requestPointerLock&&t.requestPointerLock()}),document.addEventListener("pointerlockchange",()=>{this.locked=document.pointerLockElement===t}),addEventListener("mousemove",e=>{this.locked&&(this.lookX+=e.movementX,this.lookY+=e.movementY)}),addEventListener("wheel",e=>{this.enabled&&(this.zoom+=e.deltaY)},{passive:!0})}down(t){return this.keys.has(t)}pressed(t){return this.justPressed.has(t)}endFrame(){this.justPressed.clear()}consumeLook(){let t={x:this.lookX,y:this.lookY};return this.lookX=0,this.lookY=0,t}consumeZoom(){let t=this.zoom;return this.zoom=0,t}moveVec(){let t=0,e=0;this.enabled&&((this.down("KeyW")||this.down("ArrowUp"))&&(e+=1),(this.down("KeyS")||this.down("ArrowDown"))&&(e-=1),(this.down("KeyD")||this.down("ArrowRight"))&&(t+=1),(this.down("KeyA")||this.down("ArrowLeft"))&&(t-=1),t+=this.gpMove.x,e+=this.gpMove.y);let n=Math.min(1,Math.hypot(t,e));return{x:t,y:e,len:n}}pollGamepad(t){let e=navigator.getGamepads?navigator.getGamepads():[],n=e&&[...e].find(a=>a);if(!n){this.gpMove.x=this.gpMove.y=0,this.gpRun=!1;return}let i=a=>Math.abs(a)<.15?0:a;this.gpMove.x=i(n.axes[0]),this.gpMove.y=-i(n.axes[1]),this.lookX+=i(n.axes[2])*900*t,this.lookY+=i(n.axes[3])*600*t,this.gpRun=n.buttons[10]&&n.buttons[10].pressed||n.buttons[7]&&n.buttons[7].value>.4;let r=(a,o)=>{let l=n.buttons[a],c=this["_gp"+a];this["_gp"+a]=l&&l.pressed,l&&l.pressed&&!c&&this.justPressed.add(o)};r(0,"Space"),r(3,"KeyV"),r(9,"Escape"),r(8,"KeyM")}};function df(s,t){let e=s.scramble?90:60,n=(t+s.phase)%e,i={x:"r",z:"r",pedX:!1,pedZ:!1,scramble:!1,flash:!1,p:n};return n<24?i.x="g":n<27?i.x="y":n>=30&&n<54?i.z="g":n>=54&&n<57&&(i.z="y"),s.scramble?(i.scramble=n>=60&&n<84,i.pedX=i.pedZ=i.scramble,i.flash=n>=80&&n<84):(i.pedX=n>=30&&n<52,i.pedZ=n<22,i.flash=n>=18&&n<22||n>=48&&n<52),i}var yc=class{constructor(t,e=600){let n=new Vr(.17,12),i=new Ti({color:16777215,toneMapped:!1});this.mesh=new Ks(n,i,e),this.mesh.instanceColor=new Ki(new Float32Array(e*3),3),this.mesh.frustumCulled=!1,this.mesh.count=0,this.mesh.layers.enable(1),t.add(this.mesh);let r=new Ci(.3,.26);this.ped=new Ks(r,new Ti({color:16777215,toneMapped:!1}),e),this.ped.instanceColor=new Ki(new Float32Array(e*3),3),this.ped.frustumCulled=!1,this.ped.count=0,t.add(this.ped),this.max=e,this.m4=new le,this.q=new kn,this.v=new U,this.s=new U(1,1,1),this.Y=new U(0,1,0),this.cG=new ft(.1,2.6,1.6),this.cY=new ft(3,1.9,.1),this.cR=new ft(3.2,.12,.08)}update(t,e,n){let i=0,r=0;for(let a of t){if(Math.abs(a.x-n.x)>180||Math.abs(a.z-n.z)>180)continue;let o=df(a.node,e),l=Math.cos(a.yaw),c=Math.sin(a.yaw);if(this.q.setFromAxisAngle(this.Y,a.yaw),a.kind==="car"&&i<this.max){let f=a.axis==="x"?o.x:o.z,h=f==="g"?-.65:f==="y"?0:.65,u=f==="g"?this.cG:f==="y"?this.cY:this.cR;this.v.set(a.x+h*l+.02*c,a.y,a.z-h*c+.02*l),this.m4.compose(this.v,this.q,this.s),this.mesh.setMatrixAt(i,this.m4),this.mesh.setColorAt(i,u),i++}else if(a.kind==="ped"&&r<this.max){let f=a.axis==="z"?o.pedX:o.pedZ,h=o.flash&&Math.floor(e*3)%2===0,u=f?.2:.6,d=f?h?new ft(0,0,0):this.cG:this.cR;this.v.set(a.x+.36*c,a.y+u,a.z+.36*l),this.m4.compose(this.v,this.q,this.s),this.ped.setMatrixAt(r,this.m4),this.ped.setColorAt(r,d),r++}}this.mesh.count=i,this.ped.count=r,this.mesh.instanceMatrix.needsUpdate=!0,this.ped.instanceMatrix.needsUpdate=!0,this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0),this.ped.instanceColor&&(this.ped.instanceColor.needsUpdate=!0)}};var Se=s=>document.getElementById(s),pf=-1260,mf=-1260,X_=2320,q_=2520,Ae=.8,Y_={towers:"#2b3550",office:"#2c3346",neon:"#3a2a44",entertainment:"#44283c",upscale:"#3a3546",mixed:"#2e3040",residential:"#2a2e36",oldtown:"#3a3028",harbor:"#26313a",park:"#1f3a2a"},Mc=class{constructor(t){this.g=t,this.mapCanvas=document.createElement("canvas"),this.lastDistrict=null,this.toastT=0,this.open=null,this.mini=Se("minimap"),this.miniCtx=this.mini.getContext("2d"),this.big=Se("mapcanvas"),this.bigCtx=this.big.getContext("2d"),this.mapView={x:-300,z:0,zoom:.45},this.wire()}renderMap(t){let e=this.mapCanvas;e.width=Math.round(X_*Ae),e.height=Math.round(q_*Ae);let n=e.getContext("2d"),i=o=>(o-pf)*Ae,r=o=>(o-mf)*Ae;n.fillStyle="#0b1220",n.fillRect(0,0,e.width,e.height),n.fillStyle="#151a24",n.fillRect(i(ne.x0-40),r(ne.z0-40),(ne.coastX-ne.x0+40)*Ae,(ne.z1-ne.z0+80)*Ae),n.fillStyle="#0d2236",n.fillRect(i(ne.coastX),0,e.width,e.height),n.fillStyle="#3a4152";for(let o of t.roads)n.fillRect(i(o.x0),r(o.z0),(o.x1-o.x0)*Ae,(o.z1-o.z0)*Ae);for(let o of t.blocks)n.fillStyle=o.type==="park"||o.type==="pocketpark"?"#1d4430":o.type==="temple"?"#3a3326":Y_[o.dtype]||"#2a2e36",n.fillRect(i(o.x0),r(o.z0),(o.x1-o.x0)*Ae,(o.z1-o.z0)*Ae);for(let o of t.buildings)for(let l of o.shells){let c=l.y1,f=Math.min(1,c/120);n.fillStyle=`rgb(${70+f*60},${78+f*60},${96+f*70})`,n.fillRect(i(l.x0),r(l.z0),Math.max(1,(l.x1-l.x0)*Ae),Math.max(1,(l.z1-l.z0)*Ae))}n.fillStyle="#c8a24a";for(let o of t.roads)o.kind==="arterial"&&(o.axis==="x"?n.fillRect(i(o.x0),r(o.c)-1.5,(o.x1-o.x0)*Ae,3):n.fillRect(i(o.c)-1.5,r(o.z0),3,(o.z1-o.z0)*Ae));n.strokeStyle="#2a6a9a",n.lineWidth=18*Ae,n.lineJoin="round",n.lineCap="round",n.beginPath(),t.river.pts.forEach((o,l)=>l?n.lineTo(i(o[0]),r(o[1])):n.moveTo(i(o[0]),r(o[1]))),n.stroke(),n.strokeStyle="#6abf3a",n.lineWidth=4,n.beginPath(),t.rail.pts.forEach((o,l)=>l?n.lineTo(i(o[0]),r(o[1])):n.moveTo(i(o[0]),r(o[1]))),n.closePath(),n.stroke(),n.font='bold 22px "Hiragino Sans", "Noto Sans JP", sans-serif',n.textAlign="center";for(let o of t.stations)n.fillStyle="#fff",n.strokeStyle="#6abf3a",n.lineWidth=4,n.beginPath(),n.arc(i(o.x),r(o.z),9,0,Math.PI*2),n.fill(),n.stroke(),n.fillStyle="#b8f0a0",n.fillText(o.jp+"\u99C5",i(o.x),r(o.z)-16);for(let o of t.districts)n.fillStyle="rgba(255,255,255,0.85)",n.font='bold 30px "Hiragino Sans", "Noto Sans JP", sans-serif',n.fillText(o.jp,i(o.x),r(o.z)),n.fillStyle="rgba(255,190,220,0.8)",n.font='600 16px -apple-system, "Helvetica Neue", sans-serif',n.fillText(o.name.toUpperCase(),i(o.x),r(o.z)+22);let a=(o,l,c,f)=>{n.fillStyle=f,n.beginPath(),n.arc(i(o),r(l),7,0,Math.PI*2),n.fill(),n.font="600 15px -apple-system, sans-serif",n.fillStyle=f,n.fillText(c,i(o),r(l)+24)};for(let o of t.specials){let l=o.block,c=(l.x0+l.x1)/2,f=(l.z0+l.z1)/2;o.kind==="yoyogi"&&a(c,l.z0+80,"\u26E9 Shrine","#ffb070"),o.kind==="shiba"&&a(l.x1-124,l.z0+144,"\u{1F5FC} Tower","#ff7040"),o.kind==="asakusa"&&a(c+12,f,"\u534D Temple","#ffb070")}a(-600,220,"Scramble","#ff6ab8"),this.mapImg=e}drawMini(t,e,n){let i=this.mini,r=this.miniCtx,a=i.width,o=i.height;r.save(),r.clearRect(0,0,a,o),r.beginPath(),r.arc(a/2,o/2,a/2-2,0,Math.PI*2),r.clip(),r.fillStyle="#0b1220",r.fillRect(0,0,a,o),r.translate(a/2,o/2),r.rotate(n);let l=1.6;r.scale(l,l),r.drawImage(this.mapImg,-(t-pf)*Ae,-(e-mf)*Ae),r.restore(),r.save(),r.translate(a/2,o/2),r.rotate(n-this.g.player.facing+Math.PI),r.fillStyle="#ff4fa0",r.strokeStyle="#fff",r.lineWidth=2,r.beginPath(),r.moveTo(0,-9),r.lineTo(6,7),r.lineTo(0,3),r.lineTo(-6,7),r.closePath(),r.fill(),r.stroke(),r.restore(),r.save(),r.translate(a/2,o/2),r.rotate(n),r.fillStyle="#fff",r.font="bold 13px -apple-system, sans-serif",r.textAlign="center",r.fillText("N",0,-o/2+16),r.restore(),r.strokeStyle="rgba(255,255,255,0.35)",r.lineWidth=2,r.beginPath(),r.arc(a/2,o/2,a/2-2,0,Math.PI*2),r.stroke()}drawBig(){let t=this.big,e=t.getBoundingClientRect(),n=Math.min(2,window.devicePixelRatio||1);t.width!==Math.round(e.width*n)&&(t.width=Math.round(e.width*n),t.height=Math.round(e.height*n));let i=this.bigCtx,r=this.mapView;i.setTransform(1,0,0,1,0,0),i.fillStyle="#0b1220",i.fillRect(0,0,t.width,t.height);let a=r.zoom*n;i.setTransform(a,0,0,a,t.width/2-(r.x-pf)*Ae*a,t.height/2-(r.z-mf)*Ae*a),i.drawImage(this.mapImg,0,0);let o=this.g.player.pos;i.setTransform(1,0,0,1,0,0);let l=t.width/2+(o.x-r.x)*Ae*a,c=t.height/2+(o.z-r.z)*Ae*a;if(i.fillStyle="#ff4fa0",i.strokeStyle="#fff",i.lineWidth=3*n,i.beginPath(),i.arc(l,c,8*n,0,Math.PI*2),i.fill(),i.stroke(),this.hoverWorld){i.fillStyle="rgba(255,255,255,0.9)",i.font=`${13*n}px -apple-system, sans-serif`;let f=this.g.city.districtAt(this.hoverWorld.x,this.hoverWorld.z);i.fillText(`${f.jp}  ${f.name}  \u2014 click to travel`,this.hoverPx.x*n+14,this.hoverPx.y*n-10)}}screenToWorld(t,e){let n=this.big,i=n.getBoundingClientRect(),r=this.mapView,a=r.zoom;return{x:r.x+(t-i.width/2)/(Ae*a),z:r.z+(e-i.height/2)/(Ae*a)}}update(t){let e=this.g,n=e.player.pos;Se("clock").textContent=e.tod.label();let i={clear:"\u2600\uFE0E Clear",cloudy:"\u2601\uFE0E Cloudy",rain:"\u2602 Rain",storm:"\u26C8 Storm",mist:"\u3030 Mist",drizzle:"\u2602 Drizzle"}[e.weather.state];Se("weather").textContent=e.tod.night>.5&&e.weather.state==="clear"?"\u263E Clear":i;let r=e.city.districtAt(n.x,n.z);if(r!==this.lastDistrict){this.lastDistrict=r,Se("dname-jp").textContent=r.jp,Se("dname-en").textContent=r.name;let a=Se("district");a.classList.remove("show"),a.offsetWidth,a.classList.add("show")}this.frame||(this.frame=0),this.frame++%2===0&&this.drawMini(n.x,n.z,e.player.yaw),this.open==="map"&&this.drawBig(),Se("fps").textContent=e.fpsText||""}show(t){this.open=t;for(let n of["pause","map","settings","controls"])Se(n).classList.toggle("open",n===t);let e=!!t;this.g.input.enabled=!e,e&&document.pointerLockElement&&document.exitPointerLock(),this.g.paused=t==="pause"||t==="settings"||t==="controls",t==="map"&&(this.mapView.x=this.g.player.pos.x,this.mapView.z=this.g.player.pos.z),t==="settings"&&this.syncSettings()}wire(){let t=this.g;addEventListener("keydown",a=>{if(t.started){if(a.code==="Escape")a.preventDefault(),this.show(this.open?null:"pause");else if(a.code==="KeyM")this.show(this.open==="map"?null:this.open?this.open:"map");else if(a.code==="KeyP"&&!this.open)document.body.classList.toggle("photo");else if(a.code==="KeyH"&&!this.open)Se("help").classList.toggle("hidden");else if(a.code==="KeyT"&&!this.open)t.tod.hours=(t.tod.hours+1)%24;else if(a.code==="KeyR"&&!this.open){let o=f0,l=o.indexOf(t.weather.state);t.weather.set(o[(l+1)%o.length]),this.toast("Weather: "+t.weather.state)}}}),Se("btn-resume").onclick=()=>this.show(null),Se("btn-map").onclick=()=>this.show("map"),Se("btn-settings").onclick=()=>this.show("settings"),Se("btn-controls").onclick=()=>this.show("controls"),Se("btn-update").onclick=()=>t.updater.check(!0);for(let a of document.querySelectorAll("[data-back]"))a.onclick=()=>this.show("pause");Se("map-close").onclick=()=>this.show(null);let e=this.big,n=null;e.addEventListener("mousedown",a=>{n={x:a.clientX,y:a.clientY,vx:this.mapView.x,vz:this.mapView.z,moved:!1}}),addEventListener("mouseup",a=>{if(n&&!n.moved&&this.open==="map"&&a.target===e){let o=e.getBoundingClientRect(),l=this.screenToWorld(a.clientX-o.left,a.clientY-o.top);t.travel(l.x,l.z),this.show(null)}n=null}),e.addEventListener("mousemove",a=>{let o=e.getBoundingClientRect();if(this.hoverPx={x:a.clientX-o.left,y:a.clientY-o.top},this.hoverWorld=this.screenToWorld(this.hoverPx.x,this.hoverPx.y),n){let l=a.clientX-n.x,c=a.clientY-n.y;Math.abs(l)+Math.abs(c)>4&&(n.moved=!0),this.mapView.x=n.vx-l/(Ae*this.mapView.zoom),this.mapView.z=n.vz-c/(Ae*this.mapView.zoom)}}),e.addEventListener("wheel",a=>{a.preventDefault(),this.mapView.zoom=Math.max(.2,Math.min(3,this.mapView.zoom*Math.exp(-a.deltaY*.0015)))},{passive:!1});let i=t.settings,r=(a,o,l,c="range")=>{let f=Se(a),h=Se(a+"-v"),u=()=>{let d=c==="check"?f.checked:c==="select"?f.value:parseFloat(f.value);i[o]=d,h&&(h.textContent=c==="range"?Math.round(d*100)/100:""),l&&l(d),t.saveSettings()};f.addEventListener("input",u),f.addEventListener("change",u)};r("s-preset","preset",a=>t.applyPreset(a),"select"),r("s-scale","scale",()=>t.applySettings()),r("s-shadows","shadows",()=>t.applySettings(),"check"),r("s-refl","reflections",()=>t.applySettings(),"check"),r("s-bloom","bloom",()=>t.applySettings(),"check"),r("s-lights","lights",()=>t.applySettings()),r("s-fov","fov",()=>t.applySettings()),r("s-sens","sens",()=>t.applySettings()),r("s-invert","invertY",()=>t.applySettings(),"check"),r("s-volume","volume",()=>t.applySettings()),r("s-timespeed","timeSpeed",()=>t.applySettings()),r("s-draw","draw",()=>t.applySettings()),Se("s-time").addEventListener("input",a=>{t.tod.hours=parseFloat(a.target.value)}),Se("s-weather").addEventListener("change",a=>{let o=a.target.value;o==="auto"?t.weather.auto=!0:(t.weather.auto=!1,t.weather.set(o))}),Se("s-fps").addEventListener("change",a=>{i.showFps=a.target.checked,Se("fps").style.display=i.showFps?"block":"none",t.saveSettings()})}syncSettings(){let t=this.g.settings,e=(n,i,r="range")=>{let a=Se(n);if(!a)return;r==="check"?a.checked=!!i:a.value=i;let o=Se(n+"-v");o&&r==="range"&&(o.textContent=Math.round(i*100)/100)};e("s-preset",t.preset,"select"),e("s-scale",t.scale),e("s-shadows",t.shadows,"check"),e("s-refl",t.reflections,"check"),e("s-bloom",t.bloom,"check"),e("s-lights",t.lights),e("s-fov",t.fov),e("s-sens",t.sens),e("s-invert",t.invertY,"check"),e("s-volume",t.volume),e("s-timespeed",t.timeSpeed),e("s-draw",t.draw),e("s-time",this.g.tod.hours),Se("s-weather").value=this.g.weather.auto?"auto":this.g.weather.state,Se("s-fps").checked=!!t.showFps}toast(t){let e=Se("toast");e.textContent=t,e.classList.remove("show"),e.offsetWidth,e.classList.add("show")}};var Z_="6nmsb4mvzs-ui/tokyioghol",K_=`https://raw.githubusercontent.com/${Z_}/main/version.json`,Sc=class{constructor(t){this.hud=t,this.local=window.TOKYO_BUILD||{version:"dev",build:0},this.remote=null,this.dismissed=!1;let e=document.getElementById("version");e&&(e.textContent=`v${this.local.version} (build ${this.local.build})`),document.getElementById("upd-close").onclick=()=>{this.dismissed=!0,document.getElementById("update").classList.remove("show")}}start(){this.check(!1),setInterval(()=>this.check(!1),600*1e3)}async check(t){try{let e=await fetch(K_+"?t="+Date.now(),{cache:"no-store"});if(!e.ok)throw new Error("HTTP "+e.status);let n=await e.json();this.remote=n,(n.build||0)>(this.local.build||0)?this.show(n):t&&this.hud.toast(`You're up to date \u2014 v${this.local.version}`)}catch{t&&this.hud.toast("Could not reach GitHub to check for updates")}}show(t){if(this.dismissed)return;let e=document.getElementById("update");document.getElementById("upd-title").textContent=`Update available: v${t.version}`;let n=document.getElementById("upd-notes");n.innerHTML="";for(let i of(t.notes||[]).slice(0,6)){let r=document.createElement("li");r.textContent=i,n.appendChild(r)}e.classList.add("show")}};var bc=class{constructor(){this.ctx=null,this.volume=.8,this.lastStep=0,this.chirpT=0,this.crowT=8,this.bugT=0}start(){if(this.ctx){this.ctx.state==="suspended"&&this.ctx.resume();return}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e=this.ctx=new t;this.master=e.createGain(),this.master.gain.value=this.volume;let n=e.createDynamicsCompressor();this.master.connect(n),n.connect(e.destination);let i=e.sampleRate*2,r=e.createBuffer(1,i,e.sampleRate),a=r.getChannelData(0),o=0;for(let p=0;p<i;p++)a[p]=Math.random()*2-1;this.noise=r;let l=e.createBuffer(1,i,e.sampleRate),c=l.getChannelData(0);for(let p=0;p<i;p++)o=(o+.02*(Math.random()*2-1))/1.02,c[p]=o*3.5;this.brown=l;let f=(p,x,g)=>{let m=e.createBufferSource();m.buffer=p,m.loop=!0;let _=m;for(let y of x)_.connect(y),_=y;let v=e.createGain();return v.gain.value=g,_.connect(v),v.connect(this.master),m.start(),v},h=(p,x=.7)=>{let g=e.createBiquadFilter();return g.type="lowpass",g.frequency.value=p,g.Q.value=x,g},u=p=>{let x=e.createBiquadFilter();return x.type="highpass",x.frequency.value=p,x},d=(p,x)=>{let g=e.createBiquadFilter();return g.type="bandpass",g.frequency.value=p,g.Q.value=x,g};this.traffic=f(this.brown,[h(260)],0),this.hum=f(this.brown,[h(900),u(120)],0),this.rainG=f(this.noise,[u(700),h(7e3)],0),this.rainHeavy=f(this.brown,[h(1200)],0),this.wind=f(this.noise,[d(500,.6)],0),this.lp=h,this.bp=d,this.hp=u}setVolume(t){this.volume=t,this.master&&(this.master.gain.value=t)}burst(t,e,n,i,r="bandpass",a=0){let o=this.ctx,l=o.createBufferSource();l.buffer=this.noise;let c=o.createBiquadFilter();c.type=r,c.frequency.value=t,c.Q.value=e;let f=o.createGain(),h=o.currentTime+a;f.gain.setValueAtTime(0,h),f.gain.linearRampToValueAtTime(i,h+.005),f.gain.exponentialRampToValueAtTime(1e-4,h+n),l.connect(c),c.connect(f),f.connect(this.master),l.start(h,Math.random()*1.5),l.stop(h+n+.05)}tone(t,e,n,i,r="sine",a=0){let o=this.ctx,l=o.createOscillator();l.type=r;let c=o.createGain(),f=o.currentTime+a;l.frequency.setValueAtTime(t,f),l.frequency.exponentialRampToValueAtTime(e,f+n),c.gain.setValueAtTime(0,f),c.gain.linearRampToValueAtTime(i,f+.01),c.gain.exponentialRampToValueAtTime(1e-4,f+n),l.connect(c),c.connect(this.master),l.start(f),l.stop(f+n+.05)}update(t,e){if(!this.ctx||this.ctx.state!=="running")return;let n=this.ctx,i=n.currentTime,r=e.player.pos,a=(h,u)=>h.gain.setTargetAtTime(u,i,.4),o=e.city.districtAt(r.x,r.z),l=o.type==="park",c={neon:1,entertainment:.9,towers:.8,office:.8,mixed:.7,upscale:.7,harbor:.5,oldtown:.5,residential:.35,park:.15}[o.type]||.5;a(this.traffic,.07*c*(1-e.tod.night*.35)),a(this.hum,(l?.01:.035)*(1-e.tod.night*.4));let f=e.player.umbrellaOpen?1.25:1;if(a(this.rainG,e.weather.rain*.22*f),a(this.rainHeavy,Math.max(0,e.weather.rain-.5)*.25),a(this.wind,(l?.03:.012)+e.weather.overcast*.02+(r.y>20?.06:0)),e.player.stepEvent!==this.lastStep){this.lastStep=e.player.stepEvent;let h=e.weather.wet,u=e.player.speed>4;this.burst(900+Math.random()*500,1.2,.08,u?.22:.13,"bandpass"),h>.3&&this.burst(3500+Math.random()*1500,.8,.12,.08*h,"bandpass")}if(e.player.landed&&(e.player.landed=!1,this.burst(500,1,.15,.3,"lowpass")),this.chirpT-=t,this.chirpT<=0){let h=null,u=45;for(let d of e.city.chunkAt(r.x,r.z).nodes)if(d.signal){let p=Math.hypot(d.x-r.x,d.z-r.z);p<u&&(u=p,h=d)}if(h){let d=df(h,e.signalTime);if(d.pedX||d.pedZ){let x=(1-u/45)*.06;d.pedX&&!d.scramble?(this.tone(2900,2200,.09,x,"sine"),this.tone(2900,2200,.09,x,"sine",.13)):this.tone(1800,3200,.12,x,"sine"),this.chirpT=d.flash?.35:.9}else this.chirpT=.5}else this.chirpT=1}if(this.crowT-=t,this.crowT<=0&&(this.crowT=6+Math.random()*18,e.tod.night<.3&&e.weather.rain<.2)){let h=.05+Math.random()*.04;for(let u=0;u<2+(Math.random()*2|0);u++)this.tone(620,420,.28,h,"sawtooth",u*.42),this.burst(900,3,.25,h*.6,"bandpass",u*.42)}if(e.tod.night>.6&&e.weather.rain<.1&&(this.bugT-=t,this.bugT<=0)){this.bugT=.18+Math.random()*.3;let h=l?1:.25;this.tone(4200+Math.random()*600,4100,.05,.012*h,"sine")}e.weather.thunderAt!==void 0&&(e.weather.thunderAt-=t,e.weather.thunderAt<=0&&(e.weather.thunderAt=void 0,this.burst(90,.5,3.5,.7,"lowpass"),this.burst(160,.5,2,.4,"lowpass",.2)))}};var gi=s=>document.getElementById(s),gf={low:{scale:.6,shadows:!1,reflections:!1,bloom:!0,lights:4,draw:170},medium:{scale:.75,shadows:!0,reflections:!0,bloom:!0,lights:6,draw:210},high:{scale:.85,shadows:!0,reflections:!0,bloom:!0,lights:10,draw:240},ultra:{scale:1,shadows:!0,reflections:!0,bloom:!0,lights:12,draw:290}},J_={preset:"high",...gf.high,fov:62,sens:1,invertY:!1,volume:.8,timeSpeed:1,showFps:!1},xf=class{constructor(){this.paused=!1,this.started=!1,this.settings={...J_,...this.loadJSON("tokyo.settings",{})}}loadJSON(t,e){try{return JSON.parse(localStorage.getItem(t))||e}catch{return e}}saveSettings(){try{localStorage.setItem("tokyo.settings",JSON.stringify(this.settings))}catch{}}progress(t,e){return gi("load-bar").style.width=Math.round(t*100)+"%",e&&(gi("load-text").textContent=e),new Promise(n=>requestAnimationFrame(()=>setTimeout(n,0)))}async init(){let t=(f,h,u)=>d=>this.progress(f+(h-f)*d,u);await this.progress(.01,"Waking up the city\u2026");let e=gi("game");this.rnd=new gc(e);let n=this.rnd.r;if(!n.capabilities.isWebGL2)throw new Error("WebGL 2 is required");this.scene=new Ys,this.scene.fog=new Nr(1053728,.0015),this.camera=new je(this.settings.fov,innerWidth/innerHeight,.3,5600),this.camera.layers.enable(1),await this.progress(.03,"Painting textures\u2026");let i=await Ad(n,t(.03,.18,"Painting textures\u2026"));Vt.uAlbedoArr.value=i.albedo,Vt.uEmissiveArr.value=i.emissive,await this.progress(.18,"Writing signs\u2026");let r=await Pd(n,t(.18,.3,"Writing signs\u2026"));this.atlas=r.texture,await this.progress(.3,"Planning streets\u2026"),this.city=i0(1337);let a=this.city.river.field,o=new Ai(a.tex,a.TW,a.TH,ir,dn);o.magFilter=Oe,o.minFilter=Oe,o.needsUpdate=!0,Vt.uRiverSdf.value=o,Vt.uRiverRect.value.set(a.x0,a.z0,a.w,a.h),await this.progress(.36,"Raising buildings\u2026"),this.collision=new ec(this.city),this.world=new ac(this.city,this.scene,this.collision,this.atlas),await this.world.buildStatic(t(.36,.86,"Raising buildings\u2026")),await this.progress(.87,"Filling the river\u2026"),this.water=c0(this.city,this.scene),this.screens=h0(this.city,this.scene,this.atlas),this.sky=new Ca(this.scene),this.tod=new lc,this.lighting=new cc(this.scene),this.weather=new fc(this.scene),this.input=new vc(e),this.player=new _c(this.scene,this.collision,this.input),this.signals=new yc(this.scene),await this.progress(.9,"Switching on the signals\u2026"),this.signalTime=0,this.rnd.init(this.scene,this.camera),this.hud=new Mc(this),this.hud.renderMap(this.city),this.updater=new Sc(this.hud),this.audio=new bc,this.pmrem=new rr(n),this.envScene=new Ys,this.envSky=new Ca(this.envScene),this.envSky.mesh.material=this.sky.mesh.material;let l=this.loadJSON("tokyo.state",null);l&&isFinite(l.x)?(this.player.teleport(l.x,l.z),this.tod.hours=l.hours,l.weather&&this.weather.set(l.weather,!0)):(this.player.teleport(-592,228),this.player.yaw=Math.PI*.25,this.player.pitch=-.22,this.player.dist=6),this.applySettings(),await this.progress(.93,"Lighting lanterns\u2026"),this.world.loadAround(this.player.pos.x,this.player.pos.z),this.player.teleport(this.player.pos.x,this.player.pos.z),this.tick(.016,!0),n.compile(this.scene,this.camera),await this.progress(1,"Ready"),addEventListener("resize",()=>this.rnd.resize()),this.updater.start(),gi("loading").classList.add("done"),gi("start").classList.add("open");let c=()=>{gi("start").classList.remove("open"),this.started=!0,this.audio.start(),this.audio.setVolume(this.settings.volume),e.requestPointerLock&&e.requestPointerLock()};gi("start").addEventListener("click",c,{once:!0}),setInterval(()=>this.saveState(),8e3),addEventListener("beforeunload",()=>this.saveState()),this.last=performance.now(),this.fpsAcc=0,this.fpsN=0,this.slowT=0,this.lightT=0,this.envT=99,requestAnimationFrame(f=>this.loop(f))}saveState(){if(this.player)try{localStorage.setItem("tokyo.state",JSON.stringify({x:this.player.pos.x,z:this.player.pos.z,hours:this.tod.hours,weather:this.weather.state}))}catch{}}applyPreset(t){gf[t]&&Object.assign(this.settings,gf[t]),this.settings.preset=t,this.applySettings(),this.hud&&this.hud.syncSettings()}applySettings(){let t=this.settings,e=this.rnd.quality,n=e.scale!==t.scale;e.scale=t.scale,e.shadows=t.shadows,e.reflections=t.reflections,e.bloom=t.bloom,e.lights=Math.round(t.lights),e.reflScale=t.preset==="ultra"?.6:t.preset==="high"?.5:.35,this.lighting.shadowsEnabled=t.shadows,n&&this.rnd.resize(),this.camera.fov=t.fov,this.camera.updateProjectionMatrix(),this.input.sens=.0022*t.sens,this.input.invertY=t.invertY,this.world.nearRadius=t.draw,Vt.uFadeFar.value=t.draw,this.tod.speed=1/60*t.timeSpeed,this.audio&&this.audio.setVolume(t.volume),gi("fps").style.display=t.showFps?"block":"none"}travel(t,e){let n=null,i=1/0;for(let r of this.city.nodes){let a=(r.x-t)**2+(r.z-e)**2;a<i&&(i=a,n=r)}n&&(t=n.x+n.wx/2+2.5,e=n.z+n.wz/2+2.5),pi(this.city,t,e)<12&&(e-=20),this.world.loadAround(t,e),this.player.teleport(t,e),this.hud.toast(this.city.districtAt(t,e).jp+" \u2014 "+this.city.districtAt(t,e).name)}tick(t,e=!1){Vt.uTime.value+=t;let n=this.settings;if(!this.paused||e){this.tod.update(t);let r=Math.max(0,1-pi(this.city,this.player.pos.x,this.player.pos.z)/60);this.weather.update(t,this.camera,this.tod,r,this.rnd.r.getPixelRatio()),this.player.update(t,this.camera,this.weather.rain),this.player.umbrellaOpen=this.player.char.umb.visible,this.signalTime+=t}this.world.update(this.camera.position.x,this.camera.position.z,e?1e9:4),this.lighting.update(this.tod,this.weather,this.sky,this.scene,this.player.pos,this.rnd.r),this.weather.flash>0&&(this.lighting.hemi.intensity+=this.weather.flash*3,Vt.uNight.value*=1-this.weather.flash*.5);let i=this.water.mat.uniforms;i.uSunDirW.value.copy(this.tod.sunDir.y>0?this.tod.sunDir:this.tod.moonDir),i.uSunColW.value.copy(this.lighting.sun.color).multiplyScalar(this.lighting.sun.intensity*.5),i.uSkyCol.value.copy(this.lighting.fogColor),this.sky.follow(this.camera),this.lightT-=t,(this.lightT<=0||e)&&(this.lightT=.15,this.rnd.updateLights(this.world.activeLights(),this.camera,Vt.uNight.value,Vt.uLamps.value)),this.signals.update(this.world.signals,this.signalTime,this.camera.position),this.envT+=t,(this.envT>4||e)&&(this.envT=0,this.envSky.mesh.position.set(0,0,0),this.envRT&&this.envRT.dispose(),this.envRT=this.pmrem.fromScene(this.envScene,.02,1,6e3),this.scene.environment=this.envRT.texture,this.scene.environmentIntensity=.6),this.camera.updateMatrixWorld(),this.rnd.renderReflection(this.world),this.rnd.render(t),this.hud.update(t),this.audio&&this.audio.update(t,this)}loop(t){requestAnimationFrame(n=>this.loop(n));let e=Math.min(.05,Math.max(.001,(t-this.last)/1e3));if(this.last=t,this.input.pollGamepad(e),this.tick(e),this.input.endFrame(),this.fpsAcc+=e,this.fpsN++,this.fpsAcc>1){let n=this.fpsN/this.fpsAcc;if(this.fpsText=Math.round(n)+" fps",this.fpsAcc=0,this.fpsN=0,this.started&&!this.paused&&n<26?this.slowT++:this.slowT=0,this.slowT>=6&&!this.settings.manual){let i=["ultra","high","medium","low"],r=i.indexOf(this.settings.preset);r>=0&&r<i.length-1&&(this.applyPreset(i[r+1]),this.saveSettings(),this.hud.toast("Graphics lowered to "+i[r+1]+" for smoother play")),this.slowT=0}}}},m0=new xf;window.game=m0;m0.init().catch(s=>{console.error(s),gi("load-text").textContent="Something went wrong: "+(s&&s.message?s.message:s),gi("loading").classList.add("error")});})();
