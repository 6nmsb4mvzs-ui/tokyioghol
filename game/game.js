(()=>{var ru=0,Wh=1,au=2;var ga=1,gl=2,gr=3,ai=0,xn=1,bn=2,Wi=0,xr=1,Vi=2,Vh=3,Xh=4,xl=5;var Xi=100,ou=101,lu=102,cu=103,hu=104,xa=200,_l=201,fu=202,uu=203,Yh=204,qh=205,du=206,pu=207,vl=208,mu=209,gu=210,xu=211,_u=212,vu=213,yu=214,Oo=0,Uo=1,ko=2,rr=3,Bo=4,Ho=5,Go=6,Wo=7,Kh=0,Mu=1,bu=2,yi=0,_a=1,va=2,ya=3,Ns=4,Ma=5,ba=6,Sa=7;var Zh=300,Ds=301,_r=302,yl=303,Ml=304,Is=1e3,mi=1001,Vo=1002,fn=1003,Su=1004;var wa=1005;var Xe=1006,bl=1007;var Sn=1008;var wn=1009,Jh=1010,$h=1011,vr=1012,Sl=1013,oi=1014,$n=1015,$e=1016,wl=1017,Tl=1018,Fs=1020,jh=35902,Qh=35899,t0=1021,e0=1022,li=1023,Oi=1026,Yi=1027,yr=1028,El=1029,ms=1030,Al=1031;var Rl=1033,Ta=33776,Ea=33777,Aa=33778,Ra=33779,Cl=35840,Il=35841,Pl=35842,Ll=35843,zl=36196,Nl=37492,Dl=37496,Fl=37488,Ol=37489,Ca=37490,Ul=37491,kl=37808,Bl=37809,Hl=37810,Gl=37811,Wl=37812,Vl=37813,Xl=37814,Yl=37815,ql=37816,Kl=37817,Zl=37818,Jl=37819,$l=37820,jl=37821,Ql=36492,tc=36494,ec=36495,nc=36283,ic=36284,Ia=36285,sc=36286;var Kr=2300,Xo=2301,Do=2302,Nh=2303,Dh=2400,Fh=2401,Oh=2402;var wu=3200;var rc=0,Tu=1,qi="",Ge="srgb",Zr="srgb-linear",Jr="linear",me="srgb";var Fo=7680;var Eu=519,Au=512,Ru=513,Cu=514,n0=515,Iu=516,Pu=517,i0=518,s0=519,Lu=35044;var r0="300 es",Zn=2e3,ar=2001;function sm(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function rm(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function $r(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function zu(){let s=$r("canvas");return s.style.display="block",s}var Rf={},or=null;function a0(...s){let t="THREE."+s.shift();or?or("log",t,...s):console.log(t,...s)}function Nu(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function kt(...s){s=Nu(s);let t="THREE."+s.shift();if(or)or("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Yt(...s){s=Nu(s);let t="THREE."+s.shift();if(or)or("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function qr(...s){let t=s.join(" ");t in Rf||(Rf[t]=!0,kt(...s))}function Du(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Fu={[Oo]:Oo,[ko]:Go,[Bo]:Bo,[rr]:Ho,[Uo]:Uo,[Go]:ko,[Wo]:Wo,[Ho]:rr},gi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},yn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var fh=Math.PI/180,Yo=180/Math.PI;function Pa(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(yn[s&255]+yn[s>>8&255]+yn[s>>16&255]+yn[s>>24&255]+"-"+yn[t&255]+yn[t>>8&255]+"-"+yn[t>>16&15|64]+yn[t>>24&255]+"-"+yn[e&63|128]+yn[e>>8&255]+"-"+yn[e>>16&255]+yn[e>>24&255]+yn[n&255]+yn[n>>8&255]+yn[n>>16&255]+yn[n>>24&255]).toLowerCase()}function he(s,t,e){return Math.max(t,Math.min(e,s))}function am(s,t){return(s%t+t)%t}function uh(s,t,e){return(1-e)*s+e*t}function Ou(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function o0(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function om(s,t){if(t.constructor===Float32Array)return s;let e=o0(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function lm(s,t){if(t.constructor===Float32Array)return s;let e=o0(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var u0=class u0{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(he(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};u0.prototype.isVector2=!0;var Nt=u0,Jn=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let c=n[i+0],h=n[i+1],u=n[i+2],f=n[i+3],l=r[a+0],d=r[a+1],m=r[a+2],p=r[a+3];if(f!==p||c!==l||h!==d||u!==m){let x=c*l+h*d+u*m+f*p;x<0&&(l=-l,d=-d,m=-m,p=-p,x=-x);let g=1-o;if(x<.9995){let _=Math.acos(x),v=Math.sin(_);g=Math.sin(g*_)/v,o=Math.sin(o*_)/v,c=c*g+l*o,h=h*g+d*o,u=u*g+m*o,f=f*g+p*o}else{c=c*g+l*o,h=h*g+d*o,u=u*g+m*o,f=f*g+p*o;let _=1/Math.sqrt(c*c+h*h+u*u+f*f);c*=_,h*=_,u*=_,f*=_}}t[e]=c,t[e+1]=h,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],c=n[i+1],h=n[i+2],u=n[i+3],f=r[a],l=r[a+1],d=r[a+2],m=r[a+3];return t[e]=o*m+u*f+c*d-h*l,t[e+1]=c*m+u*l+h*f-o*d,t[e+2]=h*m+u*d+o*l-c*f,t[e+3]=u*m-o*f-c*l-h*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,h=o(n/2),u=o(i/2),f=o(r/2),l=c(n/2),d=c(i/2),m=c(r/2);switch(a){case"XYZ":this._x=l*u*f+h*d*m,this._y=h*d*f-l*u*m,this._z=h*u*m+l*d*f,this._w=h*u*f-l*d*m;break;case"YXZ":this._x=l*u*f+h*d*m,this._y=h*d*f-l*u*m,this._z=h*u*m-l*d*f,this._w=h*u*f+l*d*m;break;case"ZXY":this._x=l*u*f-h*d*m,this._y=h*d*f+l*u*m,this._z=h*u*m+l*d*f,this._w=h*u*f-l*d*m;break;case"ZYX":this._x=l*u*f-h*d*m,this._y=h*d*f+l*u*m,this._z=h*u*m-l*d*f,this._w=h*u*f+l*d*m;break;case"YZX":this._x=l*u*f+h*d*m,this._y=h*d*f+l*u*m,this._z=h*u*m-l*d*f,this._w=h*u*f-l*d*m;break;case"XZY":this._x=l*u*f-h*d*m,this._y=h*d*f-l*u*m,this._z=h*u*m+l*d*f,this._w=h*u*f+l*d*m;break;default:kt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],c=e[9],h=e[2],u=e[6],f=e[10],l=n+o+f;if(l>0){let d=.5/Math.sqrt(l+1);this._w=.25/d,this._x=(u-c)*d,this._y=(r-h)*d,this._z=(a-i)*d}else if(n>o&&n>f){let d=2*Math.sqrt(1+n-o-f);this._w=(u-c)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(r+h)/d}else if(o>f){let d=2*Math.sqrt(1+o-n-f);this._w=(r-h)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(c+u)/d}else{let d=2*Math.sqrt(1+f-n-o);this._w=(a-i)/d,this._x=(r+h)/d,this._y=(c+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(he(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,c=e._y,h=e._z,u=e._w;return this._x=n*u+a*o+i*h-r*c,this._y=i*u+a*c+r*o-n*h,this._z=r*u+a*h+n*c-i*o,this._w=a*u-n*o-i*c-r*h,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let c=1-e;if(o<.9995){let h=Math.acos(o),u=Math.sin(h);c=Math.sin(c*h)/u,e=Math.sin(e*h)/u,this._x=this._x*c+n*e,this._y=this._y*c+i*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+i*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},d0=class d0{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Cf.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Cf.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,c=t.w,h=2*(a*i-o*n),u=2*(o*e-r*i),f=2*(r*n-a*e);return this.x=e+c*h+a*f-o*u,this.y=n+c*u+o*h-r*f,this.z=i+c*f+r*u-a*h,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this.z=he(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this.z=he(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=i*c-r*o,this.y=r*a-n*c,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return dh.copy(this).projectOnVector(t),this.sub(dh)}reflect(t){return this.sub(dh.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(he(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};d0.prototype.isVector3=!0;var B=d0,dh=new B,Cf=new Jn,p0=class p0{constructor(t,e,n,i,r,a,o,c,h){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,c,h)}set(t,e,n,i,r,a,o,c,h){let u=this.elements;return u[0]=t,u[1]=i,u[2]=o,u[3]=e,u[4]=r,u[5]=c,u[6]=n,u[7]=a,u[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],c=n[6],h=n[1],u=n[4],f=n[7],l=n[2],d=n[5],m=n[8],p=i[0],x=i[3],g=i[6],_=i[1],v=i[4],y=i[7],b=i[2],S=i[5],M=i[8];return r[0]=a*p+o*_+c*b,r[3]=a*x+o*v+c*S,r[6]=a*g+o*y+c*M,r[1]=h*p+u*_+f*b,r[4]=h*x+u*v+f*S,r[7]=h*g+u*y+f*M,r[2]=l*p+d*_+m*b,r[5]=l*x+d*v+m*S,r[8]=l*g+d*y+m*M,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],c=t[6],h=t[7],u=t[8];return e*a*u-e*o*h-n*r*u+n*o*c+i*r*h-i*a*c}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],c=t[6],h=t[7],u=t[8],f=u*a-o*h,l=o*c-u*r,d=h*r-a*c,m=e*f+n*l+i*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let p=1/m;return t[0]=f*p,t[1]=(i*h-u*n)*p,t[2]=(o*n-i*a)*p,t[3]=l*p,t[4]=(u*e-i*c)*p,t[5]=(i*r-o*e)*p,t[6]=d*p,t[7]=(n*c-h*e)*p,t[8]=(a*e-n*r)*p,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let c=Math.cos(r),h=Math.sin(r);return this.set(n*c,n*h,-n*(c*a+h*o)+a+t,-i*h,i*c,-i*(-h*a+c*o)+o+e,0,0,1),this}scale(t,e){return qr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ph.makeScale(t,e)),this}rotate(t){return qr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ph.makeRotation(-t)),this}translate(t,e){return qr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ph.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};p0.prototype.isMatrix3=!0;var qt=p0,ph=new qt,If=new qt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Pf=new qt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function cm(){let s={enabled:!0,workingColorSpace:Zr,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===me&&(i.r=Fi(i.r),i.g=Fi(i.g),i.b=Fi(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===me&&(i.r=sr(i.r),i.g=sr(i.g),i.b=sr(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===qi?Jr:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Zr]:{primaries:t,whitePoint:n,transfer:Jr,toXYZ:If,fromXYZ:Pf,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ge},outputColorSpaceConfig:{drawingBufferColorSpace:Ge}},[Ge]:{primaries:t,whitePoint:n,transfer:me,toXYZ:If,fromXYZ:Pf,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ge}}}),s}var ie=cm();function Fi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function sr(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Vs,qo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Vs===void 0&&(Vs=$r("canvas")),Vs.width=t.width,Vs.height=t.height;let i=Vs.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Vs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=$r("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Fi(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Fi(e[n]/255)*255):e[n]=Fi(e[n]);return{data:e,width:t.width,height:t.height}}else return kt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},hm=0,lr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:hm++}),this.uuid=Pa(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(mh(i[a].image)):r.push(mh(i[a]))}else r=mh(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function mh(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?qo.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(kt("Texture: Unable to serialize Texture."),{})}var fm=0,gh=new B,Cn=class s extends gi{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=mi,i=mi,r=Xe,a=Sn,o=li,c=wn,h=s.DEFAULT_ANISOTROPY,u=qi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:fm++}),this.uuid=Pa(),this.name="",this.source=new lr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=h,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Nt(0,0),this.repeat=new Nt(1,1),this.center=new Nt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(gh).x}get height(){return this.source.getSize(gh).y}get depth(){return this.source.getSize(gh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){kt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){kt(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Zh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Is:t.x=t.x-Math.floor(t.x);break;case mi:t.x=t.x<0?0:1;break;case Vo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Is:t.y=t.y-Math.floor(t.y);break;case mi:t.y=t.y<0?0:1;break;case Vo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Cn.DEFAULT_IMAGE=null;Cn.DEFAULT_MAPPING=Zh;Cn.DEFAULT_ANISOTROPY=1;var m0=class m0{constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,c=t.elements,h=c[0],u=c[4],f=c[8],l=c[1],d=c[5],m=c[9],p=c[2],x=c[6],g=c[10];if(Math.abs(u-l)<.01&&Math.abs(f-p)<.01&&Math.abs(m-x)<.01){if(Math.abs(u+l)<.1&&Math.abs(f+p)<.1&&Math.abs(m+x)<.1&&Math.abs(h+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(h+1)/2,y=(d+1)/2,b=(g+1)/2,S=(u+l)/4,M=(f+p)/4,w=(m+x)/4;return v>y&&v>b?v<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(v),i=S/n,r=M/n):y>b?y<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(y),n=S/i,r=w/i):b<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(b),n=M/r,i=w/r),this.set(n,i,r,e),this}let _=Math.sqrt((x-m)*(x-m)+(f-p)*(f-p)+(l-u)*(l-u));return Math.abs(_)<.001&&(_=1),this.x=(x-m)/_,this.y=(f-p)/_,this.z=(l-u)/_,this.w=Math.acos((h+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this.z=he(this.z,t.z,e.z),this.w=he(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this.z=he(this.z,t,e),this.w=he(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};m0.prototype.isVector4=!0;var be=m0,Ko=class extends gi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Xe,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new be(0,0,t,e),this.scissorTest=!1,this.viewport=new be(0,0,t,e),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new Cn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Xe,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new lr(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ve=class extends Ko{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ls=class extends Cn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=fn,this.minFilter=fn,this.wrapR=mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Zo=class extends Cn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=fn,this.minFilter=fn,this.wrapR=mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var ml=class ml{constructor(t,e,n,i,r,a,o,c,h,u,f,l,d,m,p,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,c,h,u,f,l,d,m,p,x)}set(t,e,n,i,r,a,o,c,h,u,f,l,d,m,p,x){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=i,g[1]=r,g[5]=a,g[9]=o,g[13]=c,g[2]=h,g[6]=u,g[10]=f,g[14]=l,g[3]=d,g[7]=m,g[11]=p,g[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ml().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/Xs.setFromMatrixColumn(t,0).length(),r=1/Xs.setFromMatrixColumn(t,1).length(),a=1/Xs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(i),h=Math.sin(i),u=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let l=a*u,d=a*f,m=o*u,p=o*f;e[0]=c*u,e[4]=-c*f,e[8]=h,e[1]=d+m*h,e[5]=l-p*h,e[9]=-o*c,e[2]=p-l*h,e[6]=m+d*h,e[10]=a*c}else if(t.order==="YXZ"){let l=c*u,d=c*f,m=h*u,p=h*f;e[0]=l+p*o,e[4]=m*o-d,e[8]=a*h,e[1]=a*f,e[5]=a*u,e[9]=-o,e[2]=d*o-m,e[6]=p+l*o,e[10]=a*c}else if(t.order==="ZXY"){let l=c*u,d=c*f,m=h*u,p=h*f;e[0]=l-p*o,e[4]=-a*f,e[8]=m+d*o,e[1]=d+m*o,e[5]=a*u,e[9]=p-l*o,e[2]=-a*h,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){let l=a*u,d=a*f,m=o*u,p=o*f;e[0]=c*u,e[4]=m*h-d,e[8]=l*h+p,e[1]=c*f,e[5]=p*h+l,e[9]=d*h-m,e[2]=-h,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){let l=a*c,d=a*h,m=o*c,p=o*h;e[0]=c*u,e[4]=p-l*f,e[8]=m*f+d,e[1]=f,e[5]=a*u,e[9]=-o*u,e[2]=-h*u,e[6]=d*f+m,e[10]=l-p*f}else if(t.order==="XZY"){let l=a*c,d=a*h,m=o*c,p=o*h;e[0]=c*u,e[4]=-f,e[8]=h*u,e[1]=l*f+p,e[5]=a*u,e[9]=d*f-m,e[2]=m*f-d,e[6]=o*u,e[10]=p*f+l}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(um,t,dm)}lookAt(t,e,n){let i=this.elements;return On.subVectors(t,e),On.lengthSq()===0&&(On.z=1),On.normalize(),ns.crossVectors(n,On),ns.lengthSq()===0&&(Math.abs(n.z)===1?On.x+=1e-4:On.z+=1e-4,On.normalize(),ns.crossVectors(n,On)),ns.normalize(),co.crossVectors(On,ns),i[0]=ns.x,i[4]=co.x,i[8]=On.x,i[1]=ns.y,i[5]=co.y,i[9]=On.y,i[2]=ns.z,i[6]=co.z,i[10]=On.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],c=n[8],h=n[12],u=n[1],f=n[5],l=n[9],d=n[13],m=n[2],p=n[6],x=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],S=i[0],M=i[4],w=i[8],A=i[12],E=i[1],R=i[5],L=i[9],N=i[13],P=i[2],U=i[6],G=i[10],O=i[14],W=i[3],V=i[7],$=i[11],J=i[15];return r[0]=a*S+o*E+c*P+h*W,r[4]=a*M+o*R+c*U+h*V,r[8]=a*w+o*L+c*G+h*$,r[12]=a*A+o*N+c*O+h*J,r[1]=u*S+f*E+l*P+d*W,r[5]=u*M+f*R+l*U+d*V,r[9]=u*w+f*L+l*G+d*$,r[13]=u*A+f*N+l*O+d*J,r[2]=m*S+p*E+x*P+g*W,r[6]=m*M+p*R+x*U+g*V,r[10]=m*w+p*L+x*G+g*$,r[14]=m*A+p*N+x*O+g*J,r[3]=_*S+v*E+y*P+b*W,r[7]=_*M+v*R+y*U+b*V,r[11]=_*w+v*L+y*G+b*$,r[15]=_*A+v*N+y*O+b*J,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],c=t[9],h=t[13],u=t[2],f=t[6],l=t[10],d=t[14],m=t[3],p=t[7],x=t[11],g=t[15],_=c*d-h*l,v=o*d-h*f,y=o*l-c*f,b=a*d-h*u,S=a*l-c*u,M=a*f-o*u;return e*(p*_-x*v+g*y)-n*(m*_-x*b+g*S)+i*(m*v-p*b+g*M)-r*(m*y-p*S+x*M)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],a=t[5],o=t[9],c=t[2],h=t[6],u=t[10];return e*(a*u-o*h)-n*(r*u-o*c)+i*(r*h-a*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],c=t[6],h=t[7],u=t[8],f=t[9],l=t[10],d=t[11],m=t[12],p=t[13],x=t[14],g=t[15],_=e*o-n*a,v=e*c-i*a,y=e*h-r*a,b=n*c-i*o,S=n*h-r*o,M=i*h-r*c,w=u*p-f*m,A=u*x-l*m,E=u*g-d*m,R=f*x-l*p,L=f*g-d*p,N=l*g-d*x,P=_*N-v*L+y*R+b*E-S*A+M*w;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let U=1/P;return t[0]=(o*N-c*L+h*R)*U,t[1]=(i*L-n*N-r*R)*U,t[2]=(p*M-x*S+g*b)*U,t[3]=(l*S-f*M-d*b)*U,t[4]=(c*E-a*N-h*A)*U,t[5]=(e*N-i*E+r*A)*U,t[6]=(x*y-m*M-g*v)*U,t[7]=(u*M-l*y+d*v)*U,t[8]=(a*L-o*E+h*w)*U,t[9]=(n*E-e*L-r*w)*U,t[10]=(m*S-p*y+g*_)*U,t[11]=(f*y-u*S-d*_)*U,t[12]=(o*A-a*R-c*w)*U,t[13]=(e*R-n*A+i*w)*U,t[14]=(p*v-m*b-x*_)*U,t[15]=(u*b-f*v+l*_)*U,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,c=t.z,h=r*a,u=r*o;return this.set(h*a+n,h*o-i*c,h*c+i*o,0,h*o+i*c,u*o+n,u*c-i*a,0,h*c-i*o,u*c+i*a,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,h=r+r,u=a+a,f=o+o,l=r*h,d=r*u,m=r*f,p=a*u,x=a*f,g=o*f,_=c*h,v=c*u,y=c*f,b=n.x,S=n.y,M=n.z;return i[0]=(1-(p+g))*b,i[1]=(d+y)*b,i[2]=(m-v)*b,i[3]=0,i[4]=(d-y)*S,i[5]=(1-(l+g))*S,i[6]=(x+_)*S,i[7]=0,i[8]=(m+v)*M,i[9]=(x-_)*M,i[10]=(1-(l+p))*M,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Xs.set(i[0],i[1],i[2]).length(),o=Xs.set(i[4],i[5],i[6]).length(),c=Xs.set(i[8],i[9],i[10]).length();r<0&&(a=-a),ni.copy(this);let h=1/a,u=1/o,f=1/c;return ni.elements[0]*=h,ni.elements[1]*=h,ni.elements[2]*=h,ni.elements[4]*=u,ni.elements[5]*=u,ni.elements[6]*=u,ni.elements[8]*=f,ni.elements[9]*=f,ni.elements[10]*=f,e.setFromRotationMatrix(ni),n.x=a,n.y=o,n.z=c,this}makePerspective(t,e,n,i,r,a,o=Zn,c=!1){let h=this.elements,u=2*r/(e-t),f=2*r/(n-i),l=(e+t)/(e-t),d=(n+i)/(n-i),m,p;if(c)m=r/(a-r),p=a*r/(a-r);else if(o===Zn)m=-(a+r)/(a-r),p=-2*a*r/(a-r);else if(o===ar)m=-a/(a-r),p=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return h[0]=u,h[4]=0,h[8]=l,h[12]=0,h[1]=0,h[5]=f,h[9]=d,h[13]=0,h[2]=0,h[6]=0,h[10]=m,h[14]=p,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Zn,c=!1){let h=this.elements,u=2/(e-t),f=2/(n-i),l=-(e+t)/(e-t),d=-(n+i)/(n-i),m,p;if(c)m=1/(a-r),p=a/(a-r);else if(o===Zn)m=-2/(a-r),p=-(a+r)/(a-r);else if(o===ar)m=-1/(a-r),p=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return h[0]=u,h[4]=0,h[8]=0,h[12]=l,h[1]=0,h[5]=f,h[9]=0,h[13]=d,h[2]=0,h[6]=0,h[10]=m,h[14]=p,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};ml.prototype.isMatrix4=!0;var de=ml,Xs=new B,ni=new de,um=new B(0,0,0),dm=new B(1,1,1),ns=new B,co=new B,On=new B,Lf=new de,zf=new Jn,Ui=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],c=i[1],h=i[5],u=i[9],f=i[2],l=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(he(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(l,h),this._z=0);break;case"YXZ":this._x=Math.asin(-he(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(c,h)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(he(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,h)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-he(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(l,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,h));break;case"YZX":this._z=Math.asin(he(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,h),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-he(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(l,h),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:kt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Lf.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Lf,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return zf.setFromEuler(this),this.setFromQuaternion(zf,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ui.DEFAULT_ORDER="XYZ";var jr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},pm=0,Nf=new B,Ys=new Jn,Pi=new de,ho=new B,Br=new B,mm=new B,gm=new Jn,Df=new B(1,0,0),Ff=new B(0,1,0),Of=new B(0,0,1),Uf={type:"added"},xm={type:"removed"},qs={type:"childadded",child:null},xh={type:"childremoved",child:null},un=class s extends gi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:pm++}),this.uuid=Pa(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new B,e=new Ui,n=new Jn,i=new B(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new de},normalMatrix:{value:new qt}}),this.matrix=new de,this.matrixWorld=new de,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new jr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ys.setFromAxisAngle(t,e),this.quaternion.multiply(Ys),this}rotateOnWorldAxis(t,e){return Ys.setFromAxisAngle(t,e),this.quaternion.premultiply(Ys),this}rotateX(t){return this.rotateOnAxis(Df,t)}rotateY(t){return this.rotateOnAxis(Ff,t)}rotateZ(t){return this.rotateOnAxis(Of,t)}translateOnAxis(t,e){return Nf.copy(t).applyQuaternion(this.quaternion),this.position.add(Nf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Df,t)}translateY(t){return this.translateOnAxis(Ff,t)}translateZ(t){return this.translateOnAxis(Of,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Pi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ho.copy(t):ho.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Br.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Pi.lookAt(Br,ho,this.up):Pi.lookAt(ho,Br,this.up),this.quaternion.setFromRotationMatrix(Pi),i&&(Pi.extractRotation(i.matrixWorld),Ys.setFromRotationMatrix(Pi),this.quaternion.premultiply(Ys.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Yt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Uf),qs.child=t,this.dispatchEvent(qs),qs.child=null):Yt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(xm),xh.child=t,this.dispatchEvent(xh),xh.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Pi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Pi.multiply(t.parent.matrixWorld)),t.applyMatrix4(Pi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Uf),qs.child=t,this.dispatchEvent(qs),qs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Br,t,mm),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Br,gm,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let h=0,u=c.length;h<u;h++){let f=c[h];r(t.shapes,f)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,h=this.material.length;c<h;c++)o.push(r(t.materials,this.material[c]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];i.animations.push(r(t.animations,c))}}if(e){let o=a(t.geometries),c=a(t.materials),h=a(t.textures),u=a(t.images),f=a(t.shapes),l=a(t.skeletons),d=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),h.length>0&&(n.textures=h),u.length>0&&(n.images=u),f.length>0&&(n.shapes=f),l.length>0&&(n.skeletons=l),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=i,n;function a(o){let c=[];for(let h in o){let u=o[h];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};un.DEFAULT_UP=new B(0,1,0);un.DEFAULT_MATRIX_AUTO_UPDATE=!0;un.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var en=class extends un{constructor(){super(),this.isGroup=!0,this.type="Group"}},_m={type:"move"},cr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new en,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new en,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new en,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,c=this._grip,h=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(h&&t.hand){a=!0;for(let p of t.hand.values()){let x=e.getJointPose(p,n),g=this._getHandJoint(h,p);x!==null&&(g.matrix.fromArray(x.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=x.radius),g.visible=x!==null}let u=h.joints["index-finger-tip"],f=h.joints["thumb-tip"],l=u.position.distanceTo(f.position),d=.02,m=.005;h.inputState.pinching&&l>d+m?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!h.inputState.pinching&&l<=d-m&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(_m)))}return o!==null&&(o.visible=i!==null),c!==null&&(c.visible=r!==null),h!==null&&(h.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new en;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Uu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},is={h:0,s:0,l:0},fo={h:0,s:0,l:0};function _h(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var ft=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ge){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ie.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=ie.workingColorSpace){return this.r=t,this.g=e,this.b=n,ie.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=ie.workingColorSpace){if(t=am(t,1),e=he(e,0,1),n=he(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=_h(a,r,t+1/3),this.g=_h(a,r,t),this.b=_h(a,r,t-1/3)}return ie.colorSpaceToWorking(this,i),this}setStyle(t,e=Ge){function n(r){r!==void 0&&parseFloat(r)<1&&kt("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:kt("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);kt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ge){let n=Uu[t.toLowerCase()];return n!==void 0?this.setHex(n,e):kt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Fi(t.r),this.g=Fi(t.g),this.b=Fi(t.b),this}copyLinearToSRGB(t){return this.r=sr(t.r),this.g=sr(t.g),this.b=sr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ge){return ie.workingToColorSpace(Mn.copy(this),t),Math.round(he(Mn.r*255,0,255))*65536+Math.round(he(Mn.g*255,0,255))*256+Math.round(he(Mn.b*255,0,255))}getHexString(t=Ge){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ie.workingColorSpace){ie.workingToColorSpace(Mn.copy(this),e);let n=Mn.r,i=Mn.g,r=Mn.b,a=Math.max(n,i,r),o=Math.min(n,i,r),c,h,u=(o+a)/2;if(o===a)c=0,h=0;else{let f=a-o;switch(h=u<=.5?f/(a+o):f/(2-a-o),a){case n:c=(i-r)/f+(i<r?6:0);break;case i:c=(r-n)/f+2;break;case r:c=(n-i)/f+4;break}c/=6}return t.h=c,t.s=h,t.l=u,t}getRGB(t,e=ie.workingColorSpace){return ie.workingToColorSpace(Mn.copy(this),e),t.r=Mn.r,t.g=Mn.g,t.b=Mn.b,t}getStyle(t=Ge){ie.workingToColorSpace(Mn.copy(this),t);let e=Mn.r,n=Mn.g,i=Mn.b;return t!==Ge?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(is),this.setHSL(is.h+t,is.s+e,is.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(is),t.getHSL(fo);let n=uh(is.h,fo.h,e),i=uh(is.s,fo.s,e),r=uh(is.l,fo.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Mn=new ft;ft.NAMES=Uu;var Qr=class s{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new ft(t),this.density=e}clone(){return new s(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var hr=class extends un{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ui,this.environmentIntensity=1,this.environmentRotation=new Ui,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},ii=new B,Li=new B,vh=new B,zi=new B,Ks=new B,Zs=new B,kf=new B,yh=new B,Mh=new B,bh=new B,Sh=new be,wh=new be,Th=new be,os=class s{constructor(t=new B,e=new B,n=new B){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),ii.subVectors(t,e),i.cross(ii);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){ii.subVectors(i,e),Li.subVectors(n,e),vh.subVectors(t,e);let a=ii.dot(ii),o=ii.dot(Li),c=ii.dot(vh),h=Li.dot(Li),u=Li.dot(vh),f=a*h-o*o;if(f===0)return r.set(0,0,0),null;let l=1/f,d=(h*c-o*u)*l,m=(a*u-o*c)*l;return r.set(1-d-m,m,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,zi)===null?!1:zi.x>=0&&zi.y>=0&&zi.x+zi.y<=1}static getInterpolation(t,e,n,i,r,a,o,c){return this.getBarycoord(t,e,n,i,zi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,zi.x),c.addScaledVector(a,zi.y),c.addScaledVector(o,zi.z),c)}static getInterpolatedAttribute(t,e,n,i,r,a){return Sh.setScalar(0),wh.setScalar(0),Th.setScalar(0),Sh.fromBufferAttribute(t,e),wh.fromBufferAttribute(t,n),Th.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(Sh,r.x),a.addScaledVector(wh,r.y),a.addScaledVector(Th,r.z),a}static isFrontFacing(t,e,n,i){return ii.subVectors(n,e),Li.subVectors(t,e),ii.cross(Li).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ii.subVectors(this.c,this.b),Li.subVectors(this.a,this.b),ii.cross(Li).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;Ks.subVectors(i,n),Zs.subVectors(r,n),yh.subVectors(t,n);let c=Ks.dot(yh),h=Zs.dot(yh);if(c<=0&&h<=0)return e.copy(n);Mh.subVectors(t,i);let u=Ks.dot(Mh),f=Zs.dot(Mh);if(u>=0&&f<=u)return e.copy(i);let l=c*f-u*h;if(l<=0&&c>=0&&u<=0&&c-u>0)return a=c/(c-u),e.copy(n).addScaledVector(Ks,a);bh.subVectors(t,r);let d=Ks.dot(bh),m=Zs.dot(bh);if(m>=0&&d<=m)return e.copy(r);let p=d*h-c*m;if(p<=0&&h>=0&&m<=0)return o=h/(h-m),e.copy(n).addScaledVector(Zs,o);let x=u*m-d*f;if(x<=0&&f-u>=0&&d-m>=0)return kf.subVectors(r,i),o=(f-u)/(f-u+(d-m)),e.copy(i).addScaledVector(kf,o);let g=1/(x+p+l);return a=p*g,o=l*g,e.copy(n).addScaledVector(Ks,a).addScaledVector(Zs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},xi=class{constructor(t=new B(1/0,1/0,1/0),e=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(si.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(si.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=si.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,si):si.fromBufferAttribute(r,a),si.applyMatrix4(t.matrixWorld),this.expandByPoint(si);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),uo.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),uo.copy(n.boundingBox)),uo.applyMatrix4(t.matrixWorld),this.union(uo)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,si),si.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Hr),po.subVectors(this.max,Hr),Js.subVectors(t.a,Hr),$s.subVectors(t.b,Hr),js.subVectors(t.c,Hr),ss.subVectors($s,Js),rs.subVectors(js,$s),Es.subVectors(Js,js);let e=[0,-ss.z,ss.y,0,-rs.z,rs.y,0,-Es.z,Es.y,ss.z,0,-ss.x,rs.z,0,-rs.x,Es.z,0,-Es.x,-ss.y,ss.x,0,-rs.y,rs.x,0,-Es.y,Es.x,0];return!Eh(e,Js,$s,js,po)||(e=[1,0,0,0,1,0,0,0,1],!Eh(e,Js,$s,js,po))?!1:(mo.crossVectors(ss,rs),e=[mo.x,mo.y,mo.z],Eh(e,Js,$s,js,po))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,si).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(si).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ni[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ni[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ni[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ni[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ni[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ni[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ni[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ni[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ni),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Ni=[new B,new B,new B,new B,new B,new B,new B,new B],si=new B,uo=new xi,Js=new B,$s=new B,js=new B,ss=new B,rs=new B,Es=new B,Hr=new B,po=new B,mo=new B,As=new B;function Eh(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){As.fromArray(s,r);let o=i.x*Math.abs(As.x)+i.y*Math.abs(As.y)+i.z*Math.abs(As.z),c=t.dot(As),h=e.dot(As),u=n.dot(As);if(Math.max(-Math.max(c,h,u),Math.min(c,h,u))>o)return!1}return!0}var Je=new B,go=new Nt,vm=0,We=class extends gi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:vm++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Lu,this.updateRanges=[],this.gpuType=$n,this.version=0,this._normalizationScale=t!==void 0?o0(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)go.fromBufferAttribute(this,e),go.applyMatrix3(t),this.setXY(e,go.x,go.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Je.fromBufferAttribute(this,e),Je.applyMatrix3(t),this.setXYZ(e,Je.x,Je.y,Je.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Je.fromBufferAttribute(this,e),Je.applyMatrix4(t),this.setXYZ(e,Je.x,Je.y,Je.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Je.fromBufferAttribute(this,e),Je.applyNormalMatrix(t),this.setXYZ(e,Je.x,Je.y,Je.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Je.fromBufferAttribute(this,e),Je.transformDirection(t),this.setXYZ(e,Je.x,Je.y,Je.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):om(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):lm(t,this.array)}};var ta=class extends We{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var ea=class extends We{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var se=class extends We{constructor(t,e,n){super(new Float32Array(t),e,n)}},ym=new xi,Gr=new B,Ah=new B,_i=class{constructor(t=new B,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):ym.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Gr.subVectors(t,this.center);let e=Gr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Gr,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ah.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Gr.copy(t.center).add(Ah)),this.expandByPoint(Gr.copy(t.center).sub(Ah))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Mm=0,Kn=new de,Rh=new un,Qs=new B,Un=new xi,Wr=new xi,cn=new B,Le=class s extends gi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Mm++}),this.uuid=Pa(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(sm(t)?ea:ta)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new qt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Kn.makeRotationFromQuaternion(t),this.applyMatrix4(Kn),this}rotateX(t){return Kn.makeRotationX(t),this.applyMatrix4(Kn),this}rotateY(t){return Kn.makeRotationY(t),this.applyMatrix4(Kn),this}rotateZ(t){return Kn.makeRotationZ(t),this.applyMatrix4(Kn),this}translate(t,e,n){return Kn.makeTranslation(t,e,n),this.applyMatrix4(Kn),this}scale(t,e,n){return Kn.makeScale(t,e,n),this.applyMatrix4(Kn),this}lookAt(t){return Rh.lookAt(t),Rh.updateMatrix(),this.applyMatrix4(Rh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Qs).negate(),this.translate(Qs.x,Qs.y,Qs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new se(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&kt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new xi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Yt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];Un.setFromBufferAttribute(r),this.morphTargetsRelative?(cn.addVectors(this.boundingBox.min,Un.min),this.boundingBox.expandByPoint(cn),cn.addVectors(this.boundingBox.max,Un.max),this.boundingBox.expandByPoint(cn)):(this.boundingBox.expandByPoint(Un.min),this.boundingBox.expandByPoint(Un.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Yt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new _i);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Yt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(t){let n=this.boundingSphere.center;if(Un.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Wr.setFromBufferAttribute(o),this.morphTargetsRelative?(cn.addVectors(Un.min,Wr.min),Un.expandByPoint(cn),cn.addVectors(Un.max,Wr.max),Un.expandByPoint(cn)):(Un.expandByPoint(Wr.min),Un.expandByPoint(Wr.max))}Un.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)cn.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(cn));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],c=this.morphTargetsRelative;for(let h=0,u=o.count;h<u;h++)cn.fromBufferAttribute(o,h),c&&(Qs.fromBufferAttribute(t,h),cn.add(Qs)),i=Math.max(i,n.distanceToSquared(cn))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Yt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Yt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new We(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],h=new Uint8Array(n.count);for(let A=0;A<n.count;A++)o[A]=new B,c[A]=new B;let u=new B,f=new B,l=new B,d=new Nt,m=new Nt,p=new Nt,x=new B,g=new B;function _(A,E,R){h[A]=h[E]=h[R]=1,u.fromBufferAttribute(n,A),f.fromBufferAttribute(n,E),l.fromBufferAttribute(n,R),d.fromBufferAttribute(r,A),m.fromBufferAttribute(r,E),p.fromBufferAttribute(r,R),f.sub(u),l.sub(u),m.sub(d),p.sub(d);let L=1/(m.x*p.y-p.x*m.y);isFinite(L)&&(x.copy(f).multiplyScalar(p.y).addScaledVector(l,-m.y).multiplyScalar(L),g.copy(l).multiplyScalar(m.x).addScaledVector(f,-p.x).multiplyScalar(L),o[A].add(x),o[E].add(x),o[R].add(x),c[A].add(g),c[E].add(g),c[R].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let A=0,E=v.length;A<E;++A){let R=v[A],L=R.start,N=R.count;for(let P=L,U=L+N;P<U;P+=3)_(t.getX(P+0),t.getX(P+1),t.getX(P+2))}let y=new B,b=new B,S=new B,M=new B;function w(A){S.fromBufferAttribute(i,A),M.copy(S);let E=o[A];y.copy(E),y.sub(S.multiplyScalar(S.dot(E))).normalize(),b.crossVectors(M,E);let L=b.dot(c[A])<0?-1:1;a.setXYZW(A,y.x,y.y,y.z,L)}for(let A=0,E=n.count;A<E;++A)h[A]&&w(A);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new We(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let l=0,d=n.count;l<d;l++)n.setXYZ(l,0,0,0);let i=new B,r=new B,a=new B,o=new B,c=new B,h=new B,u=new B,f=new B;if(t)for(let l=0,d=t.count;l<d;l+=3){let m=t.getX(l+0),p=t.getX(l+1),x=t.getX(l+2);i.fromBufferAttribute(e,m),r.fromBufferAttribute(e,p),a.fromBufferAttribute(e,x),u.subVectors(a,r),f.subVectors(i,r),u.cross(f),o.fromBufferAttribute(n,m),c.fromBufferAttribute(n,p),h.fromBufferAttribute(n,x),o.add(u),c.add(u),h.add(u),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(p,c.x,c.y,c.z),n.setXYZ(x,h.x,h.y,h.z)}else for(let l=0,d=e.count;l<d;l+=3)i.fromBufferAttribute(e,l+0),r.fromBufferAttribute(e,l+1),a.fromBufferAttribute(e,l+2),u.subVectors(a,r),f.subVectors(i,r),u.cross(f),n.setXYZ(l+0,u.x,u.y,u.z),n.setXYZ(l+1,u.x,u.y,u.z),n.setXYZ(l+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)cn.fromBufferAttribute(t,e),cn.normalize(),t.setXYZ(e,cn.x,cn.y,cn.z)}toNonIndexed(){function t(o,c){let h=o.array,u=o.itemSize,f=o.normalized,l=new h.constructor(c.length*u),d=0,m=0;for(let p=0,x=c.length;p<x;p++){o.isInterleavedBufferAttribute?d=c[p]*o.data.stride+o.offset:d=c[p]*u;for(let g=0;g<u;g++)l[m++]=h[d++]}return new We(l,u,f)}if(this.index===null)return kt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let c=i[o],h=t(c,n);e.setAttribute(o,h)}let r=this.morphAttributes;for(let o in r){let c=[],h=r[o];for(let u=0,f=h.length;u<f;u++){let l=h[u],d=t(l,n);c.push(d)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let h=a[o];e.addGroup(h.start,h.count,h.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let h in c)c[h]!==void 0&&(t[h]=c[h]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let h=n[c];t.data.attributes[c]=h.toJSON(t.data)}let i={},r=!1;for(let c in this.morphAttributes){let h=this.morphAttributes[c],u=[];for(let f=0,l=h.length;f<l;f++){let d=h[f];u.push(d.toJSON(t.data))}u.length>0&&(i[c]=u,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let h in i){let u=i[h];this.setAttribute(h,u.clone(e))}let r=t.morphAttributes;for(let h in r){let u=[],f=r[h];for(let l=0,d=f.length;l<d;l++)u.push(f[l].clone(e));this.morphAttributes[h]=u}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let h=0,u=a.length;h<u;h++){let f=a[h];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Ch=new B,bm=new B,Sm=new qt,kn=class{constructor(t=new B(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Ch.subVectors(n,e).cross(bm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(Ch),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Sm.getNormalMatrix(t),i=this.coplanarPoint(Ch).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},wm=0,vi=class extends gi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:wm++}),this.uuid=Pa(),this.name="",this.type="Material",this.blending=xr,this.side=ai,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Yh,this.blendDst=qh,this.blendEquation=Xi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ft(0,0,0),this.blendAlpha=0,this.depthFunc=rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Eu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Fo,this.stencilZFail=Fo,this.stencilZPass=Fo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){kt(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){kt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new ft().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new kn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Nt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Nt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Di=new B,Ih=new B,xo=new B,_o=new B,fr=class{constructor(t=new B,e=new B(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Di)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Di.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Di.copy(this.origin).addScaledVector(this.direction,e),Di.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Ih.copy(t).add(e).multiplyScalar(.5),xo.copy(e).sub(t).normalize(),_o.copy(this.origin).sub(Ih);let r=t.distanceTo(e)*.5,a=-this.direction.dot(xo),o=_o.dot(this.direction),c=-_o.dot(xo),h=_o.lengthSq(),u=Math.abs(1-a*a),f,l,d,m;if(u>0)if(f=a*c-o,l=a*o-c,m=r*u,f>=0)if(l>=-m)if(l<=m){let p=1/u;f*=p,l*=p,d=f*(f+a*l+2*o)+l*(a*f+l+2*c)+h}else l=r,f=Math.max(0,-(a*l+o)),d=-f*f+l*(l+2*c)+h;else l=-r,f=Math.max(0,-(a*l+o)),d=-f*f+l*(l+2*c)+h;else l<=-m?(f=Math.max(0,-(-a*r+o)),l=f>0?-r:Math.min(Math.max(-r,-c),r),d=-f*f+l*(l+2*c)+h):l<=m?(f=0,l=Math.min(Math.max(-r,-c),r),d=l*(l+2*c)+h):(f=Math.max(0,-(a*r+o)),l=f>0?r:Math.min(Math.max(-r,-c),r),d=-f*f+l*(l+2*c)+h);else l=a>0?-r:r,f=Math.max(0,-(a*l+o)),d=-f*f+l*(l+2*c)+h;return n&&n.copy(this.origin).addScaledVector(this.direction,f),i&&i.copy(Ih).addScaledVector(xo,l),d}intersectSphere(t,e){if(t.radius<0)return null;Di.subVectors(t.center,this.origin);let n=Di.dot(this.direction),i=Di.dot(Di)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,c,h=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,l=this.origin;return h>=0?(n=(t.min.x-l.x)*h,i=(t.max.x-l.x)*h):(n=(t.max.x-l.x)*h,i=(t.min.x-l.x)*h),u>=0?(r=(t.min.y-l.y)*u,a=(t.max.y-l.y)*u):(r=(t.max.y-l.y)*u,a=(t.min.y-l.y)*u),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),f>=0?(o=(t.min.z-l.z)*f,c=(t.max.z-l.z)*f):(o=(t.max.z-l.z)*f,c=(t.min.z-l.z)*f),n>c||o>i)||((o>n||n!==n)&&(n=o),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Di)!==null}intersectTriangle(t,e,n,i,r){let a=this.origin,o=this.direction,c=o.x,h=o.y,u=o.z,f=t.x-a.x,l=t.y-a.y,d=t.z-a.z,m=e.x-a.x,p=e.y-a.y,x=e.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(c),b=Math.abs(h),S=Math.abs(u),M,w,A,E,R,L,N,P,U,G,O,W;if(y>=b&&y>=S?(A=c,L=f,U=m,W=g,c>=0?(M=h,w=u,E=l,R=d,N=p,P=x,G=_,O=v):(M=u,w=h,E=d,R=l,N=x,P=p,G=v,O=_)):b>=S?(A=h,L=l,U=p,W=_,h>=0?(M=u,w=c,E=d,R=f,N=x,P=m,G=v,O=g):(M=c,w=u,E=f,R=d,N=m,P=x,G=g,O=v)):(A=u,L=d,U=x,W=v,u>=0?(M=c,w=h,E=f,R=l,N=m,P=p,G=g,O=_):(M=h,w=c,E=l,R=f,N=p,P=m,G=_,O=g)),A===0)return null;let V=M/A,$=w/A,J=1/A,pt=E-V*L,Ft=R-$*L,j=N-V*U,xt=P-$*U,bt=G-V*W,Dt=O-$*W,mt=bt*xt-Dt*j,Kt=pt*Dt-Ft*bt,Ue=j*Ft-xt*pt;if(i){if(mt<0||Kt<0||Ue<0)return null}else if((mt<0||Kt<0||Ue<0)&&(mt>0||Kt>0||Ue>0))return null;let Ht=mt+Kt+Ue;if(Ht===0)return null;let ye=J*(mt*L+Kt*U+Ue*W);return(Ht>0?ye<0:ye>0)?null:this.at(ye/Ht,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ki=class extends vi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ft(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ui,this.combine=Kh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Bf=new de,Rs=new fr,vo=new _i,Hf=new B,yo=new B,Mo=new B,bo=new B,Ph=new B,So=new B,Gf=new B,wo=new B,Se=class extends un{constructor(t=new Le,e=new ki){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(r&&o){So.set(0,0,0);for(let c=0,h=r.length;c<h;c++){let u=o[c],f=r[c];u!==0&&(Ph.fromBufferAttribute(f,t),a?So.addScaledVector(Ph,u):So.addScaledVector(Ph.sub(e),u))}e.add(So)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),vo.copy(n.boundingSphere),vo.applyMatrix4(r),Rs.copy(t.ray).recast(t.near),!(vo.containsPoint(Rs.origin)===!1&&(Rs.intersectSphere(vo,Hf)===null||Rs.origin.distanceToSquared(Hf)>(t.far-t.near)**2))&&(Bf.copy(r).invert(),Rs.copy(t.ray).applyMatrix4(Bf),!(n.boundingBox!==null&&Rs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Rs)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,h=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,l=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,p=l.length;m<p;m++){let x=l[m],g=a[x.materialIndex],_=Math.max(x.start,d.start),v=Math.min(o.count,Math.min(x.start+x.count,d.start+d.count));for(let y=_,b=v;y<b;y+=3){let S=o.getX(y),M=o.getX(y+1),w=o.getX(y+2);i=To(this,g,t,n,h,u,f,S,M,w),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=x.materialIndex,e.push(i))}}else{let m=Math.max(0,d.start),p=Math.min(o.count,d.start+d.count);for(let x=m,g=p;x<g;x+=3){let _=o.getX(x),v=o.getX(x+1),y=o.getX(x+2);i=To(this,a,t,n,h,u,f,_,v,y),i&&(i.faceIndex=Math.floor(x/3),e.push(i))}}else if(c!==void 0)if(Array.isArray(a))for(let m=0,p=l.length;m<p;m++){let x=l[m],g=a[x.materialIndex],_=Math.max(x.start,d.start),v=Math.min(c.count,Math.min(x.start+x.count,d.start+d.count));for(let y=_,b=v;y<b;y+=3){let S=y,M=y+1,w=y+2;i=To(this,g,t,n,h,u,f,S,M,w),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=x.materialIndex,e.push(i))}}else{let m=Math.max(0,d.start),p=Math.min(c.count,d.start+d.count);for(let x=m,g=p;x<g;x+=3){let _=x,v=x+1,y=x+2;i=To(this,a,t,n,h,u,f,_,v,y),i&&(i.faceIndex=Math.floor(x/3),e.push(i))}}}};function Tm(s,t,e,n,i,r,a,o){let c;if(t.side===xn?c=n.intersectTriangle(a,r,i,!0,o):c=n.intersectTriangle(i,r,a,t.side===ai,o),c===null)return null;wo.copy(o),wo.applyMatrix4(s.matrixWorld);let h=e.ray.origin.distanceTo(wo);return h<e.near||h>e.far?null:{distance:h,point:wo.clone(),object:s}}function To(s,t,e,n,i,r,a,o,c,h){s.getVertexPosition(o,yo),s.getVertexPosition(c,Mo),s.getVertexPosition(h,bo);let u=Tm(s,t,e,n,yo,Mo,bo,Gf);if(u){let f=new B;os.getBarycoord(Gf,yo,Mo,bo,f),i&&(u.uv=os.getInterpolatedAttribute(i,o,c,h,f,new Nt)),r&&(u.uv1=os.getInterpolatedAttribute(r,o,c,h,f,new Nt)),a&&(u.normal=os.getInterpolatedAttribute(a,o,c,h,f,new B),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let l={a:o,b:c,c:h,normal:new B,materialIndex:0};os.getNormal(yo,Mo,bo,l.normal),u.face=l,u.barycoord=f}return u}var Bi=class extends Cn{constructor(t=null,e=1,n=1,i,r,a,o,c,h=fn,u=fn,f,l){super(null,a,o,c,h,u,i,r,f,l),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var cs=class extends We{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},tr=new de,Wf=new de,Eo=[],Vf=new xi,Em=new de,Vr=new Se,Xr=new _i,ur=class extends Se{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new cs(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Em)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new xi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,tr),Vf.copy(t.boundingBox).applyMatrix4(tr),this.boundingBox.union(Vf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new _i),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,tr),Xr.copy(t.boundingSphere).applyMatrix4(tr),this.boundingSphere.union(Xr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Vr.geometry=this.geometry,Vr.material=this.material,Vr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Xr.copy(this.boundingSphere),Xr.applyMatrix4(n),t.ray.intersectsSphere(Xr)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,tr),Wf.multiplyMatrices(n,tr),Vr.matrixWorld=Wf,Vr.raycast(t,Eo);for(let a=0,o=Eo.length;a<o;a++){let c=Eo[a];c.instanceId=r,c.object=this,e.push(c)}Eo.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new cs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Bi(new Float32Array(i*this.count),i,this.count,yr,$n));let r=this.morphTexture.source.data.data,a=0;for(let h=0;h<n.length;h++)a+=n[h];let o=this.geometry.morphTargetsRelative?1:1-a,c=i*t;return r[c]=o,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Cs=new _i,Am=new Nt(.5,.5),Ao=new B,hs=class{constructor(t=new kn,e=new kn,n=new kn,i=new kn,r=new kn,a=new kn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Zn,n=!1){let i=this.planes,r=t.elements,a=r[0],o=r[1],c=r[2],h=r[3],u=r[4],f=r[5],l=r[6],d=r[7],m=r[8],p=r[9],x=r[10],g=r[11],_=r[12],v=r[13],y=r[14],b=r[15];if(i[0].setComponents(h-a,d-u,g-m,b-_).normalize(),i[1].setComponents(h+a,d+u,g+m,b+_).normalize(),i[2].setComponents(h+o,d+f,g+p,b+v).normalize(),i[3].setComponents(h-o,d-f,g-p,b-v).normalize(),n)i[4].setComponents(c,l,x,y).normalize(),i[5].setComponents(h-c,d-l,g-x,b-y).normalize();else if(i[4].setComponents(h-c,d-l,g-x,b-y).normalize(),e===Zn)i[5].setComponents(h+c,d+l,g+x,b+y).normalize();else if(e===ar)i[5].setComponents(c,l,x,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Cs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Cs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Cs)}intersectsSprite(t){Cs.center.set(0,0,0);let e=Am.distanceTo(t.center);return Cs.radius=.7071067811865476+e,Cs.applyMatrix4(t.matrixWorld),this.intersectsSphere(Cs)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(Ao.x=i.normal.x>0?t.max.x:t.min.x,Ao.y=i.normal.y>0?t.max.y:t.min.y,Ao.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Ao)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Xf=new de,Jo=class s{constructor(){this.coordinateSystem=Zn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let r=e[i];Xf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new hs),n[i].setFromProjectionMatrix(Xf,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new hs),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new s().copy(this)}};var $o=class extends vi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ft(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},jo=new B,Qo=new B,Yf=new de,Yr=new fr,Ro=new _i,Lh=new B,qf=new B,tl=class extends un{constructor(t=new Le,e=new $o){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)jo.fromBufferAttribute(e,i-1),Qo.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=jo.distanceTo(Qo);t.setAttribute("lineDistance",new se(n,1))}else kt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ro.copy(n.boundingSphere),Ro.applyMatrix4(i),Ro.radius+=r,t.ray.intersectsSphere(Ro)===!1)return;Yf.copy(i).invert(),Yr.copy(t.ray).applyMatrix4(Yf);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,h=this.isLineSegments?2:1,u=n.index,l=n.attributes.position;if(u!==null){let d=Math.max(0,a.start),m=Math.min(u.count,a.start+a.count);for(let p=d,x=m-1;p<x;p+=h){let g=u.getX(p),_=u.getX(p+1),v=Co(this,t,Yr,c,g,_,p);v&&e.push(v)}if(this.isLineLoop){let p=u.getX(m-1),x=u.getX(d),g=Co(this,t,Yr,c,p,x,m-1);g&&e.push(g)}}else{let d=Math.max(0,a.start),m=Math.min(l.count,a.start+a.count);for(let p=d,x=m-1;p<x;p+=h){let g=Co(this,t,Yr,c,p,p+1,p);g&&e.push(g)}if(this.isLineLoop){let p=Co(this,t,Yr,c,m-1,d,m-1);p&&e.push(p)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Co(s,t,e,n,i,r,a){let o=s.geometry.attributes.position;if(jo.fromBufferAttribute(o,i),Qo.fromBufferAttribute(o,r),e.distanceSqToSegment(jo,Qo,Lh,qf)>n)return;Lh.applyMatrix4(s.matrixWorld);let h=t.ray.origin.distanceTo(Lh);if(!(h<t.near||h>t.far))return{distance:h,point:qf.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var Kf=new B,Zf=new B,na=class extends tl{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)Kf.fromBufferAttribute(e,i),Zf.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Kf.distanceTo(Zf);t.setAttribute("lineDistance",new se(n,1))}else kt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var el=class extends vi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ft(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Jf=new de,Uh=new fr,Io=new _i,Po=new B,ia=class extends un{constructor(t=new Le,e=new el){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Io.copy(n.boundingSphere),Io.applyMatrix4(i),Io.radius+=r,t.ray.intersectsSphere(Io)===!1)return;Jf.copy(i).invert(),Uh.copy(t.ray).applyMatrix4(Jf);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,h=n.index,f=n.attributes.position;if(h!==null){let l=Math.max(0,a.start),d=Math.min(h.count,a.start+a.count);for(let m=l,p=d;m<p;m++){let x=h.getX(m);Po.fromBufferAttribute(f,x),$f(Po,x,c,i,t,e,this)}}else{let l=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let m=l,p=d;m<p;m++)Po.fromBufferAttribute(f,m),$f(Po,m,c,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function $f(s,t,e,n,i,r,a){let o=Uh.distanceSqToPoint(s);if(o<e){let c=new B;Uh.closestPointToPoint(s,c),c.applyMatrix4(n);let h=i.ray.origin.distanceTo(c);if(h<i.near||h>i.far)return;r.push({distance:h,distanceToRay:Math.sqrt(o),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var sa=class extends Cn{constructor(t=[],e=Ds,n,i,r,a,o,c,h,u){super(t,e,n,i,r,a,o,c,h,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ps=class extends Cn{constructor(t,e,n,i,r,a,o,c,h){super(t,e,n,i,r,a,o,c,h),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Hi=class extends Cn{constructor(t,e,n=oi,i,r,a,o=fn,c=fn,h,u=Oi,f=1){if(u!==Oi&&u!==Yi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let l={width:t,height:e,depth:f};super(l,i,r,a,o,c,u,n,h),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new lr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},ra=class extends Hi{constructor(t,e=oi,n=Ds,i,r,a=fn,o=fn,c,h=Oi){let u={width:t,height:t,depth:1},f=[u,u,u,u,u,u];super(t,t,e,n,i,r,a,o,c,h),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},aa=class extends Cn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},fs=class s extends Le{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let c=[],h=[],u=[],f=[],l=0,d=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,i,a,2),m("x","z","y",1,-1,t,n,-e,i,a,3),m("x","y","z",1,-1,t,e,n,i,r,4),m("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(c),this.setAttribute("position",new se(h,3)),this.setAttribute("normal",new se(u,3)),this.setAttribute("uv",new se(f,2));function m(p,x,g,_,v,y,b,S,M,w,A){let E=y/M,R=b/w,L=y/2,N=b/2,P=S/2,U=M+1,G=w+1,O=0,W=0,V=new B;for(let $=0;$<G;$++){let J=$*R-N;for(let pt=0;pt<U;pt++){let Ft=pt*E-L;V[p]=Ft*_,V[x]=J*v,V[g]=P,h.push(V.x,V.y,V.z),V[p]=0,V[x]=0,V[g]=S>0?1:-1,u.push(V.x,V.y,V.z),f.push(pt/M),f.push(1-$/w),O+=1}}for(let $=0;$<w;$++)for(let J=0;J<M;J++){let pt=l+J+U*$,Ft=l+J+U*($+1),j=l+(J+1)+U*($+1),xt=l+(J+1)+U*$;c.push(pt,Ft,xt),c.push(Ft,j,xt),W+=6}o.addGroup(d,W,A),d+=W,l+=O}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var oa=class s extends Le{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],a=[],o=[],c=[],h=new B,u=new Nt;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let f=0,l=3;f<=e;f++,l+=3){let d=n+f/e*i;h.x=t*Math.cos(d),h.y=t*Math.sin(d),a.push(h.x,h.y,h.z),o.push(0,0,1),u.x=(a[l]/t+1)/2,u.y=(a[l+1]/t+1)/2,c.push(u.x,u.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new se(a,3)),this.setAttribute("normal",new se(o,3)),this.setAttribute("uv",new se(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},la=class s extends Le{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let h=this;i=Math.floor(i),r=Math.floor(r);let u=[],f=[],l=[],d=[],m=0,p=[],x=n/2,g=0;_(),a===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(u),this.setAttribute("position",new se(f,3)),this.setAttribute("normal",new se(l,3)),this.setAttribute("uv",new se(d,2));function _(){let y=new B,b=new B,S=0,M=(e-t)/n;for(let w=0;w<=r;w++){let A=[],E=w/r,R=E*(e-t)+t;for(let L=0;L<=i;L++){let N=L/i,P=N*c+o,U=Math.sin(P),G=Math.cos(P);b.x=R*U,b.y=-E*n+x,b.z=R*G,f.push(b.x,b.y,b.z),y.set(U,M,G).normalize(),l.push(y.x,y.y,y.z),d.push(N,1-E),A.push(m++)}p.push(A)}for(let w=0;w<i;w++)for(let A=0;A<r;A++){let E=p[A][w],R=p[A+1][w],L=p[A+1][w+1],N=p[A][w+1];(t>0||A!==0)&&(u.push(E,R,N),S+=3),(e>0||A!==r-1)&&(u.push(R,L,N),S+=3)}h.addGroup(g,S,0),g+=S}function v(y){let b=m,S=new Nt,M=new B,w=0,A=y===!0?t:e,E=y===!0?1:-1;for(let L=1;L<=i;L++)f.push(0,x*E,0),l.push(0,E,0),d.push(.5,.5),m++;let R=m;for(let L=0;L<=i;L++){let P=L/i*c+o,U=Math.cos(P),G=Math.sin(P);M.x=A*G,M.y=x*E,M.z=A*U,f.push(M.x,M.y,M.z),l.push(0,E,0),S.x=U*.5+.5,S.y=G*.5*E+.5,d.push(S.x,S.y),m++}for(let L=0;L<i;L++){let N=b+L,P=R+L;y===!0?u.push(P,P+1,N):u.push(P+1,P,N),w+=3}h.addGroup(g,w,y===!0?1:2),g+=w}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Gi=class s extends Le{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),c=Math.floor(i),h=o+1,u=c+1,f=t/o,l=e/c,d=[],m=[],p=[],x=[];for(let g=0;g<u;g++){let _=g*l-a;for(let v=0;v<h;v++){let y=v*f-r;m.push(y,-_,0),p.push(0,0,1),x.push(v/o),x.push(1-g/c)}}for(let g=0;g<c;g++)for(let _=0;_<o;_++){let v=_+h*g,y=_+h*(g+1),b=_+1+h*(g+1),S=_+1+h*g;d.push(v,y,S),d.push(y,b,S)}this.setIndex(d),this.setAttribute("position",new se(m,3)),this.setAttribute("normal",new se(p,3)),this.setAttribute("uv",new se(x,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var Ls=class s extends Le{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),h=0,u=[],f=new B,l=new B,d=[],m=[],p=[],x=[];for(let g=0;g<=n;g++){let _=[],v=g/n,y=a+v*o,b=t*Math.cos(y),S=Math.sqrt(t*t-b*b),M=0;g===0&&a===0?M=.5/e:g===n&&c===Math.PI&&(M=-.5/e);for(let w=0;w<=e;w++){let A=w/e,E=i+A*r;f.x=-S*Math.cos(E),f.y=b,f.z=S*Math.sin(E),m.push(f.x,f.y,f.z),l.copy(f).normalize(),p.push(l.x,l.y,l.z),x.push(A+M,1-v),_.push(h++)}u.push(_)}for(let g=0;g<n;g++)for(let _=0;_<e;_++){let v=u[g][_+1],y=u[g][_],b=u[g+1][_],S=u[g+1][_+1];(g!==0||a>0)&&d.push(v,y,S),(g!==n-1||c<Math.PI)&&d.push(y,b,S)}this.setIndex(d),this.setAttribute("position",new se(m,3)),this.setAttribute("normal",new se(p,3)),this.setAttribute("uv",new se(x,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Os(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];if(jf(i))i.isRenderTargetTexture?(kt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(jf(i[0])){let r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function Tn(s){let t={};for(let e=0;e<s.length;e++){let n=Os(s[e]);for(let i in n)t[i]=n[i]}return t}function jf(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Rm(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function l0(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ie.workingColorSpace}var Ki={clone:Os,merge:Tn},Cm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Im=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,_e=class extends vi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Cm,this.fragmentShader=Im,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Os(t.uniforms),this.uniformsGroups=Rm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new ft().setHex(i.value);break;case"v2":this.uniforms[n].value=new Nt().fromArray(i.value);break;case"v3":this.uniforms[n].value=new B().fromArray(i.value);break;case"v4":this.uniforms[n].value=new be().fromArray(i.value);break;case"m3":this.uniforms[n].value=new qt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new de().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},dr=class extends _e{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},ri=class extends vi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ft(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ft(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=rc,this.normalScale=new Nt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ui,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var nl=class extends vi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=wu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},il=class extends vi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function er(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function Lo(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var us=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},sl=class extends us{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Dh,endingEnd:Dh}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],c=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case Fh:r=t,o=2*e-n;break;case Oh:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Fh:a=t,c=2*n-e;break;case Oh:a=1,c=n+i[1]-i[0];break;default:a=t-1,c=e}let h=(n-e)*.5,u=this.valueSize;this._weightPrev=h/(e-o),this._weightNext=h/(c-n),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,h=c-o,u=this._offsetPrev,f=this._offsetNext,l=this._weightPrev,d=this._weightNext,m=(n-e)/(i-e),p=m*m,x=p*m,g=-l*x+2*l*p-l*m,_=(1+l)*x+(-1.5-2*l)*p+(-.5+l)*m+1,v=(-1-d)*x+(1.5+d)*p+.5*m,y=d*x-d*p;for(let b=0;b!==o;++b)r[b]=g*a[u+b]+_*a[h+b]+v*a[c+b]+y*a[f+b];return r}},rl=class extends us{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,h=c-o,u=(n-e)/(i-e),f=1-u;for(let l=0;l!==o;++l)r[l]=a[h+l]*f+a[c+l]*u;return r}},al=class extends us{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},ol=class extends us{interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,h=c-o,u=this.inTangents,f=this.outTangents;if(!u||!f){let m=(n-e)/(i-e),p=1-m;for(let x=0;x!==o;++x)r[x]=a[h+x]*p+a[c+x]*m;return r}let l=o*2,d=t-1;for(let m=0;m!==o;++m){let p=a[h+m],x=a[c+m],g=d*l+m*2,_=f[g],v=f[g+1],y=t*l+m*2,b=u[y],S=u[y+1],M=Lm(n,e,_,b,i);r[m]=ku(M,p,v,S,x)}return r}};function ku(s,t,e,n,i){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*n+s*s*s*i}function Pm(s,t,e,n,i){let r=1-s;return 3*r*r*(e-t)+6*r*s*(n-e)+3*s*s*(i-n)}function Lm(s,t,e,n,i){let r=(s-t)/(i-t);for(let a=0;a<8;a++){let o=ku(r,t,e,n,i)-s;if(Math.abs(o)<1e-10)break;let c=Pm(r,t,e,n,i);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var Bn=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=er(e,this.TimeBufferType),this.values=er(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:er(t.times,Array),values:er(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),Lo(t.settings)&&(n.settings={inTangents:er(t.settings.inTangents,Array),outTangents:er(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new al(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new rl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new sl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new ol(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Kr:e=this.InterpolantFactoryMethodDiscrete;break;case Xo:e=this.InterpolantFactoryMethodLinear;break;case Do:e=this.InterpolantFactoryMethodSmooth;break;case Nh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return kt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Kr;case this.InterpolantFactoryMethodLinear:return Xo;case this.InterpolantFactoryMethodSmooth:return Do;case this.InterpolantFactoryMethodBezier:return Nh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t;Lo(this.settings)&&(Qf(this.settings.inTangents,t),Qf(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;Lo(this.settings)&&(tu(this.settings.inTangents,t),tu(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Yt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Yt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Yt("KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(a!==null&&a>c){Yt("KeyframeTrack: Out of order keys.",this,o,c,a),t=!1;break}a=c}if(i!==void 0&&rm(i))for(let o=0,c=i.length;o!==c;++o){let h=i[o];if(isNaN(h)){Yt("KeyframeTrack: Value is not a valid number.",this,o,h),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Do,r=t.length-1,a=1;for(let o=1;o<r;++o){let c=!1,h=t[o],u=t[o+1];if(h!==u&&(o!==1||h!==t[0]))if(i)c=!0;else{let f=o*n,l=f-n,d=f+n;for(let m=0;m!==n;++m){let p=e[f+m];if(p!==e[l+m]||p!==e[d+m]){c=!0;break}}}if(c){if(o!==a){t[a]=t[o];let f=o*n,l=a*n;for(let d=0;d!==n;++d)e[l+d]=e[f+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,c=a*n,h=0;h!==n;++h)e[c+h]=e[o+h];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,Lo(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function Qf(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]+=t}function tu(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]*=t}Bn.prototype.ValueTypeName="";Bn.prototype.TimeBufferType=Float32Array;Bn.prototype.ValueBufferType=Float32Array;Bn.prototype.DefaultInterpolation=Xo;var ds=class extends Bn{constructor(t,e,n){super(t,e,n)}};ds.prototype.ValueTypeName="bool";ds.prototype.ValueBufferType=Array;ds.prototype.DefaultInterpolation=Kr;ds.prototype.InterpolantFactoryMethodLinear=void 0;ds.prototype.InterpolantFactoryMethodSmooth=void 0;var ll=class extends Bn{constructor(t,e,n,i){super(t,e,n,i)}};ll.prototype.ValueTypeName="color";var cl=class extends Bn{constructor(t,e,n,i){super(t,e,n,i)}};cl.prototype.ValueTypeName="number";var hl=class extends us{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-e)/(i-e),h=t*o;for(let u=h+o;h!==u;h+=4)Jn.slerpFlat(r,0,a,h-o,a,h,c);return r}},ca=class extends Bn{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new hl(this.times,this.values,this.getValueSize(),t)}};ca.prototype.ValueTypeName="quaternion";ca.prototype.InterpolantFactoryMethodSmooth=void 0;var ps=class extends Bn{constructor(t,e,n){super(t,e,n)}};ps.prototype.ValueTypeName="string";ps.prototype.ValueBufferType=Array;ps.prototype.DefaultInterpolation=Kr;ps.prototype.InterpolantFactoryMethodLinear=void 0;ps.prototype.InterpolantFactoryMethodSmooth=void 0;var fl=class extends Bn{constructor(t,e,n,i){super(t,e,n,i)}};fl.prototype.ValueTypeName="vector";var ul=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,c,h=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){o++,r===!1&&i.onStart!==void 0&&i.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,i.onProgress!==void 0&&i.onProgress(u,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(u){i.onError!==void 0&&i.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,f){return h.push(u,f),this},this.removeHandler=function(u){let f=h.indexOf(u);return f!==-1&&h.splice(f,2),this},this.getHandler=function(u){for(let f=0,l=h.length;f<l;f+=2){let d=h[f],m=h[f+1];if(d.global&&(d.lastIndex=0),d.test(u))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Bu=new ul,dl=class{constructor(t){this.manager=t!==void 0?t:Bu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};dl.DEFAULT_MATERIAL_NAME="__DEFAULT";var pr=class extends un{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new ft(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},ha=class extends pr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(un.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ft(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},zh=new de,eu=new B,nu=new B,fa=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Nt(512,512),this.mapType=wn,this.map=null,this.mapPass=null,this.matrix=new de,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new hs,this._frameExtents=new Nt(1,1),this._viewportCount=1,this._viewports=[new be(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;eu.setFromMatrixPosition(t.matrixWorld),e.position.copy(eu),nu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(nu),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){zh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(zh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,c=i?i.x/r.x:0,h=i?i.y/r.y:0;t.coordinateSystem===ar||t.reversedDepth?e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+h,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+h,0,0,.5,.5,0,0,0,1),e.multiply(zh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},zo=new B,No=new Jn,pi=new B,ua=class extends un{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new de,this.projectionMatrix=new de,this.projectionMatrixInverse=new de,this.coordinateSystem=Zn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(zo,No,pi),pi.x===1&&pi.y===1&&pi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(zo,No,pi.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(zo,No,pi),pi.x===1&&pi.y===1&&pi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(zo,No,pi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},as=new B,iu=new Nt,su=new Nt,hn=class extends ua{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Yo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(fh*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Yo*2*Math.atan(Math.tan(fh*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){as.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(as.x,as.y).multiplyScalar(-t/as.z),as.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(as.x,as.y).multiplyScalar(-t/as.z)}getViewSize(t,e){return this.getViewBounds(t,iu,su),e.subVectors(su,iu)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(fh*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,h=a.fullHeight;r+=a.offsetX*i/c,e-=a.offsetY*n/h,i*=a.width/c,n*=a.height/h}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var kh=class extends fa{constructor(){super(new hn(90,1,.5,500)),this.isPointLightShadow=!0}},da=class extends pr{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new kh}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},zs=class extends ua{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,c=i-e;if(this.view!==null&&this.view.enabled){let h=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=h*this.view.offsetX,a=r+h*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Bh=class extends fa{constructor(){super(new zs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},pa=class extends pr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(un.DEFAULT_UP),this.updateMatrix(),this.target=new un,this.shadow=new Bh}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var nr=-90,ir=1,mr=class extends un{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new hn(nr,ir,t,e);i.layers=this.layers,this.add(i);let r=new hn(nr,ir,t,e);r.layers=this.layers,this.add(r);let a=new hn(nr,ir,t,e);a.layers=this.layers,this.add(a);let o=new hn(nr,ir,t,e);o.layers=this.layers,this.add(o);let c=new hn(nr,ir,t,e);c.layers=this.layers,this.add(c);let h=new hn(nr,ir,t,e);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,c]=e;for(let h of e)this.remove(h);if(t===Zn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===ar)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let h of e)this.add(h),h.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,h,u]=this.children,f=t.getRenderTarget(),l=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let p=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let x=!1;t.isWebGLRenderer===!0?x=t.state.buffers.depth.getReversed():x=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,i),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,i),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),n.texture.mipmapsAutoUpdate=p,t.setRenderTarget(n,5,i),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(f,l,d),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},pl=class extends hn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},ma=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=zm.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function zm(){this._document.hidden===!1&&this.reset()}var c0="\\[\\]\\.:\\/",Nm=new RegExp("["+c0+"]","g"),h0="[^"+c0+"]",Dm="[^"+c0.replace("\\.","")+"]",Fm=/((?:WC+[\/:])*)/.source.replace("WC",h0),Om=/(WCOD+)?/.source.replace("WCOD",Dm),Um=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",h0),km=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",h0),Bm=new RegExp("^"+Fm+Om+Um+km+"$"),Hm=["material","materials","bones","map"],Hh=class{constructor(t,e,n){let i=n||Ne.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Ne=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Nm,"")}static parseTrackName(t){let e=Bm.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Hm.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let c=n(o.children);if(c)return c}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){kt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let h=e.objectIndex;switch(n){case"materials":if(!t.material){Yt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Yt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Yt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===h){h=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Yt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Yt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Yt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(h!==void 0){if(t[h]===void 0){Yt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[h]}}let a=t[i];if(a===void 0){let h=e.nodeName;Yt("PropertyBinding: Trying to update property for track: "+h+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){Yt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Yt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ne.Composite=Hh;Ne.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ne.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ne.prototype.GetterByBindingType=[Ne.prototype._getValue_direct,Ne.prototype._getValue_array,Ne.prototype._getValue_arrayElement,Ne.prototype._getValue_toArray];Ne.prototype.SetterByBindingTypeAndVersioning=[[Ne.prototype._setValue_direct,Ne.prototype._setValue_direct_setNeedsUpdate,Ne.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ne.prototype._setValue_array,Ne.prototype._setValue_array_setNeedsUpdate,Ne.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ne.prototype._setValue_arrayElement,Ne.prototype._setValue_arrayElement_setNeedsUpdate,Ne.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ne.prototype._setValue_fromArray,Ne.prototype._setValue_fromArray_setNeedsUpdate,Ne.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ly=new Float32Array(1);var g0=class g0{constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}};g0.prototype.isMatrix2=!0;var Gh=g0;function f0(s,t,e,n){let i=Gm(n);switch(e){case t0:return s*t;case yr:return s*t/i.components*i.byteLength;case El:return s*t/i.components*i.byteLength;case ms:return s*t*2/i.components*i.byteLength;case Al:return s*t*2/i.components*i.byteLength;case e0:return s*t*3/i.components*i.byteLength;case li:return s*t*4/i.components*i.byteLength;case Rl:return s*t*4/i.components*i.byteLength;case Ta:case Ea:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Aa:case Ra:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Il:case Ll:return Math.max(s,16)*Math.max(t,8)/4;case Cl:case Pl:return Math.max(s,8)*Math.max(t,8)/2;case zl:case Nl:case Fl:case Ol:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Dl:case Ca:case Ul:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case kl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Bl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Hl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Gl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Wl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Vl:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Xl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Yl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case ql:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Kl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Zl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Jl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case $l:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case jl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Ql:case tc:case ec:return Math.ceil(s/4)*Math.ceil(t/4)*16;case nc:case ic:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Ia:case sc:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Gm(s){switch(s){case wn:case Jh:return{byteLength:1,components:1};case vr:case $h:case $e:return{byteLength:2,components:1};case wl:case Tl:return{byteLength:2,components:4};case oi:case Sl:case $n:return{byteLength:4,components:1};case jh:case Qh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?kt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function ld(){let s=null,t=!1,e=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Vm(s){let t=new WeakMap;function e(o,c){let h=o.array,u=o.usage,f=h.byteLength,l=s.createBuffer();s.bindBuffer(c,l),s.bufferData(c,h,u),o.onUploadCallback();let d;if(h instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)d=s.HALF_FLOAT;else if(h instanceof Uint16Array)o.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)d=s.SHORT;else if(h instanceof Uint32Array)d=s.UNSIGNED_INT;else if(h instanceof Int32Array)d=s.INT;else if(h instanceof Int8Array)d=s.BYTE;else if(h instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:l,type:d,bytesPerElement:h.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,c,h){let u=c.array,f=c.updateRanges;if(s.bindBuffer(h,o),f.length===0)s.bufferSubData(h,0,u);else{f.sort((d,m)=>d.start-m.start);let l=0;for(let d=1;d<f.length;d++){let m=f[l],p=f[d];p.start<=m.start+m.count+1?m.count=Math.max(m.count,p.start+p.count-m.start):(++l,f[l]=p)}f.length=l+1;for(let d=0,m=f.length;d<m;d++){let p=f[d];s.bufferSubData(h,p.start*u.BYTES_PER_ELEMENT,u,p.start,p.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=t.get(o);c&&(s.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let h=t.get(o);if(h===void 0)t.set(o,e(o,c));else if(h.version<o.version){if(h.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,o,c),h.version=o.version}}return{get:i,remove:r,update:a}}var Xm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ym=`#ifdef USE_ALPHAHASH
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
#endif`,qm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Km=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Zm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Jm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,$m=`#ifdef USE_AOMAP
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
#endif`,jm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Qm=`#ifdef USE_BATCHING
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
#endif`,t1=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,e1=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,n1=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,i1=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,s1=`#ifdef USE_IRIDESCENCE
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
#endif`,r1=`#ifdef USE_BUMPMAP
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
#endif`,a1=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,o1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,l1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,c1=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,h1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,f1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,u1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,d1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,p1=`#define PI 3.141592653589793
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
} // validated`,m1=`vec3 transformedNormal = objectNormal;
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
#endif`,g1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,x1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,_1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,v1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,y1="gl_FragColor = linearToOutputTexel( gl_FragColor );",M1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,b1=`#ifdef USE_ENVMAP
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
#endif`,S1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,w1=`#ifdef USE_ENVMAP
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
#endif`,T1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,E1=`#ifdef USE_ENVMAP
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
#endif`,A1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,R1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,C1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,I1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,P1=`#ifdef USE_GRADIENTMAP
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
}`,L1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,z1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,N1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,D1=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,F1=`#ifdef USE_ENVMAP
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
#endif`,O1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,U1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,k1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,B1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,H1=`PhysicalMaterial material;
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
#endif`,G1=`uniform sampler2D dfgLUT;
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
}`,W1=`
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
#endif`,V1=`#if defined( RE_IndirectDiffuse )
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
#endif`,X1=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Y1=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,q1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,K1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Z1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,J1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,$1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,j1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Q1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,tg=`#if defined( USE_POINTS_UV )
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
#endif`,eg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ng=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,ig=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,sg=`#if defined( USE_MORPHCOLORS )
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
#endif`,rg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ag=`#ifdef USE_MORPHTARGETS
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
#endif`,og=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,cg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,hg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ug=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,dg=`#ifdef USE_NORMALMAP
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
#endif`,pg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,mg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,gg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,xg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,_g=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,vg=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,yg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Mg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,bg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Sg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,wg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Tg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Eg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Ag=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Rg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Cg=`float getShadowMask() {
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
}`,Ig=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Pg=`#ifdef USE_SKINNING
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
#endif`,Lg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,zg=`#ifdef USE_SKINNING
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
#endif`,Ng=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Dg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Fg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Og=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ug=`#ifdef USE_TRANSMISSION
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
#endif`,kg=`#ifdef USE_TRANSMISSION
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
#endif`,Bg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Hg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Gg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Wg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Vg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Xg=`uniform sampler2D t2D;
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
}`,Yg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,qg=`uniform float backgroundBlurriness;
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
}`,Kg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Zg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jg=`#include <common>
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
}`,$g=`#if DEPTH_PACKING == 3200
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
}`,jg=`#define DISTANCE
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
}`,Qg=`#define DISTANCE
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
}`,tx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ex=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,nx=`uniform float scale;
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
}`,ix=`uniform vec3 diffuse;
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
}`,sx=`#include <common>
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
}`,rx=`uniform vec3 diffuse;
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
}`,ax=`#define LAMBERT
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
}`,ox=`#define LAMBERT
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
}`,lx=`#define MATCAP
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
}`,cx=`#define MATCAP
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
}`,hx=`#define NORMAL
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
}`,fx=`#define NORMAL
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
}`,ux=`#define PHONG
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
}`,dx=`#define PHONG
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
}`,px=`#define STANDARD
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
}`,mx=`#define STANDARD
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
}`,gx=`#define TOON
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
}`,xx=`#define TOON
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
}`,_x=`uniform float size;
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
}`,vx=`uniform vec3 diffuse;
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
}`,yx=`#include <common>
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
}`,Mx=`uniform vec3 color;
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
}`,bx=`uniform float rotation;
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
}`,Sx=`uniform vec3 diffuse;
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
}`,ee={alphahash_fragment:Xm,alphahash_pars_fragment:Ym,alphamap_fragment:qm,alphamap_pars_fragment:Km,alphatest_fragment:Zm,alphatest_pars_fragment:Jm,aomap_fragment:$m,aomap_pars_fragment:jm,batching_pars_vertex:Qm,batching_vertex:t1,begin_vertex:e1,beginnormal_vertex:n1,bsdfs:i1,iridescence_fragment:s1,bumpmap_pars_fragment:r1,clipping_planes_fragment:a1,clipping_planes_pars_fragment:o1,clipping_planes_pars_vertex:l1,clipping_planes_vertex:c1,color_fragment:h1,color_pars_fragment:f1,color_pars_vertex:u1,color_vertex:d1,common:p1,defaultnormal_vertex:m1,displacementmap_pars_vertex:g1,displacementmap_vertex:x1,emissivemap_fragment:_1,emissivemap_pars_fragment:v1,colorspace_fragment:y1,colorspace_pars_fragment:M1,envmap_fragment:b1,envmap_common_pars_fragment:S1,envmap_pars_fragment:w1,envmap_pars_vertex:T1,envmap_physical_pars_fragment:F1,envmap_vertex:E1,fog_vertex:A1,fog_pars_vertex:R1,fog_fragment:C1,fog_pars_fragment:I1,gradientmap_pars_fragment:P1,lightmap_pars_fragment:L1,lights_lambert_fragment:z1,lights_lambert_pars_fragment:N1,lights_pars_begin:D1,lights_toon_fragment:O1,lights_toon_pars_fragment:U1,lights_phong_fragment:k1,lights_phong_pars_fragment:B1,lights_physical_fragment:H1,lights_physical_pars_fragment:G1,lights_fragment_begin:W1,lights_fragment_maps:V1,lights_fragment_end:X1,lightprobes_pars_fragment:Y1,logdepthbuf_fragment:q1,logdepthbuf_pars_fragment:K1,logdepthbuf_pars_vertex:Z1,logdepthbuf_vertex:J1,map_fragment:$1,map_pars_fragment:j1,map_particle_fragment:Q1,map_particle_pars_fragment:tg,metalnessmap_fragment:eg,metalnessmap_pars_fragment:ng,morphinstance_vertex:ig,morphcolor_vertex:sg,morphnormal_vertex:rg,morphtarget_pars_vertex:ag,morphtarget_vertex:og,normal_fragment_begin:lg,normal_fragment_maps:cg,normal_pars_fragment:hg,normal_pars_vertex:fg,normal_vertex:ug,normalmap_pars_fragment:dg,clearcoat_normal_fragment_begin:pg,clearcoat_normal_fragment_maps:mg,clearcoat_pars_fragment:gg,iridescence_pars_fragment:xg,opaque_fragment:_g,packing:vg,premultiplied_alpha_fragment:yg,project_vertex:Mg,dithering_fragment:bg,dithering_pars_fragment:Sg,roughnessmap_fragment:wg,roughnessmap_pars_fragment:Tg,shadowmap_pars_fragment:Eg,shadowmap_pars_vertex:Ag,shadowmap_vertex:Rg,shadowmask_pars_fragment:Cg,skinbase_vertex:Ig,skinning_pars_vertex:Pg,skinning_vertex:Lg,skinnormal_vertex:zg,specularmap_fragment:Ng,specularmap_pars_fragment:Dg,tonemapping_fragment:Fg,tonemapping_pars_fragment:Og,transmission_fragment:Ug,transmission_pars_fragment:kg,uv_pars_fragment:Bg,uv_pars_vertex:Hg,uv_vertex:Gg,worldpos_vertex:Wg,background_vert:Vg,background_frag:Xg,backgroundCube_vert:Yg,backgroundCube_frag:qg,cube_vert:Kg,cube_frag:Zg,depth_vert:Jg,depth_frag:$g,distance_vert:jg,distance_frag:Qg,equirect_vert:tx,equirect_frag:ex,linedashed_vert:nx,linedashed_frag:ix,meshbasic_vert:sx,meshbasic_frag:rx,meshlambert_vert:ax,meshlambert_frag:ox,meshmatcap_vert:lx,meshmatcap_frag:cx,meshnormal_vert:hx,meshnormal_frag:fx,meshphong_vert:ux,meshphong_frag:dx,meshphysical_vert:px,meshphysical_frag:mx,meshtoon_vert:gx,meshtoon_frag:xx,points_vert:_x,points_frag:vx,shadow_vert:yx,shadow_frag:Mx,sprite_vert:bx,sprite_frag:Sx},vt={common:{diffuse:{value:new ft(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qt}},envmap:{envMap:{value:null},envMapRotation:{value:new qt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qt},normalScale:{value:new Nt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ft(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new ft(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0},uvTransform:{value:new qt}},sprite:{diffuse:{value:new ft(16777215)},opacity:{value:1},center:{value:new Nt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}}},bi={basic:{uniforms:Tn([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.fog]),vertexShader:ee.meshbasic_vert,fragmentShader:ee.meshbasic_frag},lambert:{uniforms:Tn([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new ft(0)},envMapIntensity:{value:1}}]),vertexShader:ee.meshlambert_vert,fragmentShader:ee.meshlambert_frag},phong:{uniforms:Tn([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new ft(0)},specular:{value:new ft(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ee.meshphong_vert,fragmentShader:ee.meshphong_frag},standard:{uniforms:Tn([vt.common,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.roughnessmap,vt.metalnessmap,vt.fog,vt.lights,{emissive:{value:new ft(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ee.meshphysical_vert,fragmentShader:ee.meshphysical_frag},toon:{uniforms:Tn([vt.common,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.gradientmap,vt.fog,vt.lights,{emissive:{value:new ft(0)}}]),vertexShader:ee.meshtoon_vert,fragmentShader:ee.meshtoon_frag},matcap:{uniforms:Tn([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,{matcap:{value:null}}]),vertexShader:ee.meshmatcap_vert,fragmentShader:ee.meshmatcap_frag},points:{uniforms:Tn([vt.points,vt.fog]),vertexShader:ee.points_vert,fragmentShader:ee.points_frag},dashed:{uniforms:Tn([vt.common,vt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ee.linedashed_vert,fragmentShader:ee.linedashed_frag},depth:{uniforms:Tn([vt.common,vt.displacementmap]),vertexShader:ee.depth_vert,fragmentShader:ee.depth_frag},normal:{uniforms:Tn([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,{opacity:{value:1}}]),vertexShader:ee.meshnormal_vert,fragmentShader:ee.meshnormal_frag},sprite:{uniforms:Tn([vt.sprite,vt.fog]),vertexShader:ee.sprite_vert,fragmentShader:ee.sprite_frag},background:{uniforms:{uvTransform:{value:new qt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ee.background_vert,fragmentShader:ee.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new qt}},vertexShader:ee.backgroundCube_vert,fragmentShader:ee.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ee.cube_vert,fragmentShader:ee.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ee.equirect_vert,fragmentShader:ee.equirect_frag},distance:{uniforms:Tn([vt.common,vt.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ee.distance_vert,fragmentShader:ee.distance_frag},shadow:{uniforms:Tn([vt.lights,vt.fog,{color:{value:new ft(0)},opacity:{value:1}}]),vertexShader:ee.shadow_vert,fragmentShader:ee.shadow_frag}};bi.physical={uniforms:Tn([bi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qt},clearcoatNormalScale:{value:new Nt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new qt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qt},sheen:{value:0},sheenColor:{value:new ft(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qt},transmissionSamplerSize:{value:new Nt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qt},attenuationDistance:{value:0},attenuationColor:{value:new ft(0)},specularColor:{value:new ft(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qt},anisotropyVector:{value:new Nt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qt}}]),vertexShader:ee.meshphysical_vert,fragmentShader:ee.meshphysical_frag};var ac={r:0,b:0,g:0},wx=new de,cd=new qt;cd.set(-1,0,0,0,1,0,0,0,1);function Tx(s,t,e,n,i,r){let a=new ft(0),o=i===!0?0:1,c,h,u=null,f=0,l=null;function d(_){let v=_.isScene===!0?_.background:null;if(v&&v.isTexture){let y=_.backgroundBlurriness>0;v=t.get(v,y)}return v}function m(_){let v=!1,y=d(_);y===null?x(a,o):y&&y.isColor&&(x(y,1),v=!0);let b=s.xr.getEnvironmentBlendMode();b==="additive"?e.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||v)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function p(_,v){let y=d(v);y&&y.isCubeTexture?(h===void 0&&(h=new Se(new fs(1,1,1),new _e({name:"BackgroundCubeMaterial",uniforms:Os(bi.backgroundCube.uniforms),vertexShader:bi.backgroundCube.vertexShader,fragmentShader:bi.backgroundCube.fragmentShader,side:xn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(b,S,M){this.matrixWorld.copyPosition(M.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(h)),h.material.uniforms.envMap.value=y,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(wx.makeRotationFromEuler(v.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&h.material.uniforms.backgroundRotation.value.premultiply(cd),h.material.toneMapped=ie.getTransfer(y.colorSpace)!==me,(u!==y||f!==y.version||l!==s.toneMapping)&&(h.material.needsUpdate=!0,u=y,f=y.version,l=s.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):y&&y.isTexture&&(c===void 0&&(c=new Se(new Gi(2,2),new _e({name:"BackgroundMaterial",uniforms:Os(bi.background.uniforms),vertexShader:bi.background.vertexShader,fragmentShader:bi.background.fragmentShader,side:ai,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=y,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=ie.getTransfer(y.colorSpace)!==me,y.matrixAutoUpdate===!0&&y.updateMatrix(),c.material.uniforms.uvTransform.value.copy(y.matrix),(u!==y||f!==y.version||l!==s.toneMapping)&&(c.material.needsUpdate=!0,u=y,f=y.version,l=s.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function x(_,v){_.getRGB(ac,l0(s)),e.buffers.color.setClear(ac.r,ac.g,ac.b,v,r)}function g(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,v=1){a.set(_),o=v,x(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(_){o=_,x(a,o)},render:m,addToRenderList:p,dispose:g}}function Ex(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=l(null),r=i,a=!1;function o(R,L,N,P,U){let G=!1,O=f(R,P,N,L);r!==O&&(r=O,h(r.object)),G=d(R,P,N,U),G&&m(R,P,N,U),U!==null&&t.update(U,s.ELEMENT_ARRAY_BUFFER),(G||a)&&(a=!1,y(R,L,N,P),U!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))}function c(){return s.createVertexArray()}function h(R){return s.bindVertexArray(R)}function u(R){return s.deleteVertexArray(R)}function f(R,L,N,P){let U=P.wireframe===!0,G=n[L.id];G===void 0&&(G={},n[L.id]=G);let O=R.isInstancedMesh===!0?R.id:0,W=G[O];W===void 0&&(W={},G[O]=W);let V=W[N.id];V===void 0&&(V={},W[N.id]=V);let $=V[U];return $===void 0&&($=l(c()),V[U]=$),$}function l(R){let L=[],N=[],P=[];for(let U=0;U<e;U++)L[U]=0,N[U]=0,P[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:N,attributeDivisors:P,object:R,attributes:{},index:null}}function d(R,L,N,P){let U=r.attributes,G=L.attributes,O=0,W=N.getAttributes();for(let V in W)if(W[V].location>=0){let J=U[V],pt=G[V];if(pt===void 0&&(V==="instanceMatrix"&&R.instanceMatrix&&(pt=R.instanceMatrix),V==="instanceColor"&&R.instanceColor&&(pt=R.instanceColor)),J===void 0||J.attribute!==pt||pt&&J.data!==pt.data)return!0;O++}return r.attributesNum!==O||r.index!==P}function m(R,L,N,P){let U={},G=L.attributes,O=0,W=N.getAttributes();for(let V in W)if(W[V].location>=0){let J=G[V];J===void 0&&(V==="instanceMatrix"&&R.instanceMatrix&&(J=R.instanceMatrix),V==="instanceColor"&&R.instanceColor&&(J=R.instanceColor));let pt={};pt.attribute=J,J&&J.data&&(pt.data=J.data),U[V]=pt,O++}r.attributes=U,r.attributesNum=O,r.index=P}function p(){let R=r.newAttributes;for(let L=0,N=R.length;L<N;L++)R[L]=0}function x(R){g(R,0)}function g(R,L){let N=r.newAttributes,P=r.enabledAttributes,U=r.attributeDivisors;N[R]=1,P[R]===0&&(s.enableVertexAttribArray(R),P[R]=1),U[R]!==L&&(s.vertexAttribDivisor(R,L),U[R]=L)}function _(){let R=r.newAttributes,L=r.enabledAttributes;for(let N=0,P=L.length;N<P;N++)L[N]!==R[N]&&(s.disableVertexAttribArray(N),L[N]=0)}function v(R,L,N,P,U,G,O){O===!0?s.vertexAttribIPointer(R,L,N,U,G):s.vertexAttribPointer(R,L,N,P,U,G)}function y(R,L,N,P){p();let U=P.attributes,G=N.getAttributes(),O=L.defaultAttributeValues;for(let W in G){let V=G[W];if(V.location>=0){let $=U[W];if($===void 0&&(W==="instanceMatrix"&&R.instanceMatrix&&($=R.instanceMatrix),W==="instanceColor"&&R.instanceColor&&($=R.instanceColor)),$!==void 0){let J=$.normalized,pt=$.itemSize,Ft=t.get($);if(Ft===void 0)continue;let j=Ft.buffer,xt=Ft.type,bt=Ft.bytesPerElement,Dt=xt===s.INT||xt===s.UNSIGNED_INT||$.gpuType===Sl;if($.isInterleavedBufferAttribute){let mt=$.data,Kt=mt.isInterleavedBuffer===!0?mt.stride:mt.itemSize,Ue=$.offset;if(mt.isInstancedInterleavedBuffer||mt.isInstancedBufferAttribute){for(let Ht=0;Ht<V.locationSize;Ht++)g(V.location+Ht,mt.meshPerAttribute);R.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=mt.meshPerAttribute*mt.count)}else for(let Ht=0;Ht<V.locationSize;Ht++)x(V.location+Ht);s.bindBuffer(s.ARRAY_BUFFER,j);for(let Ht=0;Ht<V.locationSize;Ht++)v(V.location+Ht,pt/V.locationSize,xt,J,Kt*bt,(Ue+pt/V.locationSize*Ht)*bt,Dt)}else{if($.isInstancedBufferAttribute){for(let mt=0;mt<V.locationSize;mt++)g(V.location+mt,$.meshPerAttribute);R.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let mt=0;mt<V.locationSize;mt++)x(V.location+mt);s.bindBuffer(s.ARRAY_BUFFER,j);for(let mt=0;mt<V.locationSize;mt++)v(V.location+mt,pt/V.locationSize,xt,J,pt*bt,pt/V.locationSize*mt*bt,Dt)}}else if(O!==void 0){let J=O[W];if(J!==void 0)switch(J.length){case 2:s.vertexAttrib2fv(V.location,J);break;case 3:s.vertexAttrib3fv(V.location,J);break;case 4:s.vertexAttrib4fv(V.location,J);break;default:s.vertexAttrib1fv(V.location,J)}}}}_()}function b(){A();for(let R in n){let L=n[R];for(let N in L){let P=L[N];for(let U in P){let G=P[U];for(let O in G)u(G[O].object),delete G[O];delete P[U]}}delete n[R]}}function S(R){if(n[R.id]===void 0)return;let L=n[R.id];for(let N in L){let P=L[N];for(let U in P){let G=P[U];for(let O in G)u(G[O].object),delete G[O];delete P[U]}}delete n[R.id]}function M(R){for(let L in n){let N=n[L];for(let P in N){let U=N[P];if(U[R.id]===void 0)continue;let G=U[R.id];for(let O in G)u(G[O].object),delete G[O];delete U[R.id]}}}function w(R){for(let L in n){let N=n[L],P=R.isInstancedMesh===!0?R.id:0,U=N[P];if(U!==void 0){for(let G in U){let O=U[G];for(let W in O)u(O[W].object),delete O[W];delete U[G]}delete N[P],Object.keys(N).length===0&&delete n[L]}}}function A(){E(),a=!0,r!==i&&(r=i,h(r.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:A,resetDefaultState:E,dispose:b,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:M,initAttributes:p,enableAttribute:x,disableUnusedAttributes:_}}function Ax(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let l=0;for(let d=0;d<u;d++)l+=h[d];e.update(l,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Rx(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let M=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(M.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(M){return!(M!==li&&n.convert(M)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(M){let w=M===$e&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(M!==wn&&M!==$n&&!w&&n.convert(M)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function c(M){if(M==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";M="mediump"}return M==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=e.precision!==void 0?e.precision:"highp",u=c(h);u!==h&&(kt("WebGLRenderer:",h,"not supported, using",u,"instead."),h=u);let f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),l=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&kt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&kt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_TEXTURE_SIZE),x=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),_=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),v=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),b=s.getParameter(s.MAX_SAMPLES),S=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:h,logarithmicDepthBuffer:l,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:m,maxTextureSize:p,maxCubemapSize:x,maxAttributes:g,maxVertexUniforms:_,maxVaryings:v,maxFragmentUniforms:y,maxSamples:b,samples:S}}function Cx(s){let t=this,e=null,n=0,i=!1,r=!1,a=new kn,o=new qt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,l){let d=f.length!==0||l||n!==0||i;return i=l,n=f.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,l){e=u(f,l,0)},this.setState=function(f,l,d){let m=f.clippingPlanes,p=f.clipIntersection,x=f.clipShadows,g=s.get(f);if(!i||m===null||m.length===0||r&&!x)r?u(null):h();else{let _=r?0:n,v=_*4,y=g.clippingState||null;c.value=y,y=u(m,l,v,d);for(let b=0;b!==v;++b)y[b]=e[b];g.clippingState=y,this.numIntersection=p?this.numPlanes:0,this.numPlanes+=_}};function h(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(f,l,d,m){let p=f!==null?f.length:0,x=null;if(p!==0){if(x=c.value,m!==!0||x===null){let g=d+p*4,_=l.matrixWorldInverse;o.getNormalMatrix(_),(x===null||x.length<g)&&(x=new Float32Array(g));for(let v=0,y=d;v!==p;++v,y+=4)a.copy(f[v]).applyMatrix4(_,o),a.normal.toArray(x,y),x[y+3]=a.constant}c.value=x,c.needsUpdate=!0}return t.numPlanes=p,t.numIntersection=0,x}}var Na=class extends Ve{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new sa(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new fs(5,5,5),r=new _e({name:"CubemapFromEquirect",uniforms:Os(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:xn,blending:Wi});r.uniforms.tEquirect.value=e;let a=new Se(i,r),o=e.minFilter;return e.minFilter===Sn&&(e.minFilter=Xe),new mr(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}},Hu=256,Ix=3,Px=20,hd=256,fd=16,Lx=3,zx=new B,Nx=new ft,br=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new mr(1,10,null),this._boxMesh=new Se(new fs(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){let{size:a=256,position:o=zx}=r,c=this._renderer;this._setSize(a);let h=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);let f=c.autoClear,l=c.autoClearColor,d=c.autoClearDepth,m=c.autoClearStencil,p=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,p===null&&(t.background=c.getClearColor(Nx));let x=new mr(n,i,u);return x.position.copy(o),x.update(c,t),c.autoClear=f,c.autoClearColor=l,c.autoClearDepth=d,c.autoClearStencil=m,t.background=p,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(h,e)),this._applyPMREM(h),h}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Wu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Hu,Ou(t))}_fromTexture(t,e){t.mapping===Ds||t.mapping===_r?this._setSize(t.image.length===0?Hu:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Gu(t,!1,!1),n=Math.log2(t)-Ix;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Gu(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===Ds||t.mapping===_r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vu()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Wu()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Dx(),this._integrationMaterial=Fx());let e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/fd);for(let a=0;a<=n;a++){let o=s.lodToRoughness(a,n);if(a>n-Lx)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{let c=o>0?Math.log2(e)+.5*Math.log2(6/(hd*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=c,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Ox());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._renderCube(t,0,n),i.envMap.value=t.texture,this._renderCube(r,0,n)}};function Gu(s,t,e){return new Na(s,{minFilter:Sn,generateMipmaps:t,type:$e,colorSpace:Zr,depthBuffer:e})}function Da(s,t,e){return new _e({name:s,uniforms:t,vertexShader:ee.cube_vert,fragmentShader:e,side:xn,blending:Wi,depthTest:!1,depthWrite:!1})}function Dx(){return Da("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${hd}u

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
	`)}function Fx(){return Da("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:fd}},`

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
	`)}function Ox(){return Da("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Px}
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
	`)}function Wu(){return Da("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Vu(){return Da("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Ux(s){let t=new WeakMap,e=new WeakMap,n=null;function i(l,d=!1){return l==null?null:d?a(l):r(l)}function r(l){if(l&&l.isTexture){let d=l.mapping;if(d===yl||d===Ml)if(t.has(l)){let m=t.get(l).texture;return o(m,l.mapping)}else{let m=l.image;if(m&&m.height>0){let p=new Na(m.height);return p.fromEquirectangularTexture(s,l),t.set(l,p),l.addEventListener("dispose",h),o(p.texture,l.mapping)}else return null}}return l}function a(l){if(l&&l.isTexture&&l.isPMREMTexture!==!0){let d=l.mapping,m=d===yl||d===Ml,p=d===Ds||d===_r;if(m||p){let x=e.get(l),g=x!==void 0?x.texture.pmremVersion:0;if(l.isRenderTargetTexture&&l.pmremVersion!==g)return n===null&&(n=new br(s)),x=m?n.fromEquirectangular(l,x):n.fromCubemap(l,x),x.texture.pmremVersion=l.pmremVersion,e.set(l,x),x.texture;if(x!==void 0)return x.texture;{let _=l.image;return m&&_&&_.height>0||p&&_&&c(_)?(n===null&&(n=new br(s)),x=m?n.fromEquirectangular(l):n.fromCubemap(l),x.texture.pmremVersion=l.pmremVersion,e.set(l,x),l.addEventListener("dispose",u),x.texture):null}}}return l}function o(l,d){return d===yl?l.mapping=Ds:d===Ml&&(l.mapping=_r),l}function c(l){let d=0,m=6;for(let p=0;p<m;p++)l[p]!==void 0&&d++;return d===m}function h(l){let d=l.target;d.removeEventListener("dispose",h);let m=t.get(d);m!==void 0&&(t.delete(d),m.dispose())}function u(l){let d=l.target;d.removeEventListener("dispose",u);let m=e.get(d);m!==void 0&&(e.delete(d),m.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:f}}function kx(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&qr("WebGLRenderer: "+n+" extension not supported."),i}}}function Bx(s,t,e,n){let i={},r=new WeakMap,a=new FinalizationRegistry(m=>delete i[m]);function o(m){c(m.target)}function c(m){m.index!==null&&t.remove(m.index);for(let x in m.attributes)t.remove(m.attributes[x]);m.removeEventListener("dispose",o),delete i[m.id],a.unregister(m);let p=r.get(m);p&&(t.remove(p),r.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function h(m,p){return i[p.id]!==void 0||(p.addEventListener("dispose",o),i[p.id]=new WeakRef(p),a.register(p,p.id,p),e.memory.geometries++),p}function u(m){let p=m.attributes;for(let x in p)t.update(p[x],s.ARRAY_BUFFER)}function f(m){let p=m.index,x=m.attributes.position,g=0;if(x===void 0)return;let _=p!==null?p.array.length:x.array.length/3-1,v=x.count>=65535?ea:ta,y=new v(Math.ceil(_/3)*6,1),b=y.array;if(p!==null){let M=p.array;g=p.version;for(let w=0,A=0;w<_;w+=3){let E=M[w+0],R=M[w+1],L=M[w+2];b[A++]=E,b[A++]=R,b[A++]=R,b[A++]=L,b[A++]=L,b[A++]=E}}else{g=x.version;for(let M=0,w=0;M<_;M+=3){let A=M+0,E=M+1,R=M+2;b[w++]=A,b[w++]=E,b[w++]=E,b[w++]=R,b[w++]=R,b[w++]=A}}y.version=g;let S=r.get(m);S&&t.remove(S),r.set(m,y)}function l(m){let p=r.get(m);if(p){let x=m.index;x!==null&&p.version<x.version&&f(m)}else f(m);return r.get(m)}function d(){for(let m in i){let p=i[m].deref();p!==void 0&&c(p)}}return{get:h,update:u,getWireframeAttribute:l,dispose:d}}function Hx(s,t,e){let n;function i(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function c(f,l){s.drawElements(n,l,r,f*a),e.update(l,n,1)}function h(f,l,d){d!==0&&(s.drawElementsInstanced(n,l,r,f*a,d),e.update(l,n,d))}function u(f,l,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,l,0,r,f,0,d);let p=0;for(let x=0;x<d;x++)p+=l[x];e.update(p,n,1)}this.setMode=i,this.setIndex=o,this.render=c,this.renderInstances=h,this.renderMultiDraw=u}function Gx(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Yt("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Wx(s,t,e){let n=new WeakMap,i=new be;function r(a,o,c){let h=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=u!==void 0?u.length:0,l=n.get(o);if(l===void 0||l.count!==f){let A=function(){M.dispose(),n.delete(o),o.removeEventListener("dispose",A)};l!==void 0&&l.texture.dispose();let d=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,p=o.morphAttributes.color!==void 0,x=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],v=0;d===!0&&(v=1),m===!0&&(v=2),p===!0&&(v=3);let y=o.attributes.position.count*v,b=1;y>t.maxTextureSize&&(b=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let S=new Float32Array(y*b*4*f),M=new ls(S,y,b,f);M.type=$n,M.needsUpdate=!0;let w=v*4;for(let E=0;E<f;E++){let R=x[E],L=g[E],N=_[E],P=y*b*4*E;for(let U=0;U<R.count;U++){let G=U*w;d===!0&&(i.fromBufferAttribute(R,U),S[P+G+0]=i.x,S[P+G+1]=i.y,S[P+G+2]=i.z,S[P+G+3]=0),m===!0&&(i.fromBufferAttribute(L,U),S[P+G+4]=i.x,S[P+G+5]=i.y,S[P+G+6]=i.z,S[P+G+7]=0),p===!0&&(i.fromBufferAttribute(N,U),S[P+G+8]=i.x,S[P+G+9]=i.y,S[P+G+10]=i.z,S[P+G+11]=N.itemSize===4?i.w:1)}}l={count:f,texture:M,size:new Nt(y,b)},n.set(o,l),o.addEventListener("dispose",A)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let d=0;for(let p=0;p<h.length;p++)d+=h[p];let m=o.morphTargetsRelative?1:1-d;c.getUniforms().setValue(s,"morphTargetBaseInfluence",m),c.getUniforms().setValue(s,"morphTargetInfluences",h)}c.getUniforms().setValue(s,"morphTargetsTexture",l.texture,e),c.getUniforms().setValue(s,"morphTargetsTextureSize",l.size)}return{update:r}}function Vx(s,t,e,n,i){let r=new WeakMap;function a(h){let u=i.render.frame,f=h.geometry,l=t.get(h,f);if(r.get(l)!==u&&(t.update(l),r.set(l,u)),h.isInstancedMesh&&(h.hasEventListener("dispose",c)===!1&&h.addEventListener("dispose",c),r.get(h)!==u&&(e.update(h.instanceMatrix,s.ARRAY_BUFFER),h.instanceColor!==null&&e.update(h.instanceColor,s.ARRAY_BUFFER),r.set(h,u))),h.isSkinnedMesh){let d=h.skeleton;r.get(d)!==u&&(d.update(),r.set(d,u))}return l}function o(){r=new WeakMap}function c(h){let u=h.target;u.removeEventListener("dispose",c),n.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:a,dispose:o}}var Xx={[_a]:"LINEAR_TONE_MAPPING",[va]:"REINHARD_TONE_MAPPING",[ya]:"CINEON_TONE_MAPPING",[Ns]:"ACES_FILMIC_TONE_MAPPING",[ba]:"AGX_TONE_MAPPING",[Sa]:"NEUTRAL_TONE_MAPPING",[Ma]:"CUSTOM_TONE_MAPPING"};function Yx(s,t,e,n,i,r){let a=new Ve(t,e,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,h=null,u=new Le;u.setAttribute("position",new se([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new se([0,2,0,0,2,0],2));let f=new dr({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),l=new Se(u,f),d=new zs(-1,1,1,-1,0,1),m=null,p=null,x=!1,g,_=null,v=[],y=!1;this.setSize=function(b,S){a.setSize(b,S),o!==null&&o.setSize(b,S),c!==null&&c.setSize(b,S);for(let M=0;M<v.length;M++){let w=v[M];w.setSize&&w.setSize(b,S)}},this.setEffects=function(b){v=b,y=v.length>0&&v[0].isRenderPass===!0;let S=a.width,M=a.height;v.length>0&&o===null&&(o=new Ve(S,M,{type:$e,depthBuffer:!1,stencilBuffer:!1}),c=new Ve(S,M,{type:$e,depthBuffer:!1,stencilBuffer:!1}));let w=i===!0&&v.some(A=>A.needsDepthTexture===!0);w!==(a.depthTexture!==null)&&(w===!0&&h===null&&(h=new Hi(S,M),r===!0&&(h.format=Yi,h.type=Fs)),a.dispose(),a.depthTexture=w?h:null,a.resolveDepthBuffer=w,a.storeMultisampledDepthBuffer=w);for(let A=0;A<v.length;A++){let E=v[A];E.setSize&&E.setSize(S,M),w&&E.needsDepthTexture===!0&&E.setDepthTexture&&E.setDepthTexture(h)}},this.begin=function(b,S){if(x||b.toneMapping===yi&&v.length===0)return!1;if(_=S,S!==null){let M=S.width,w=S.height;(a.width!==M||a.height!==w)&&this.setSize(M,w)}return y===!1&&b.setRenderTarget(a),g=b.toneMapping,b.toneMapping=yi,!0},this.hasRenderPass=function(){return y},this.end=function(b,S){b.toneMapping=g,x=!0;let M=a,w=o;for(let A=0;A<v.length;A++){let E=v[A];E.enabled!==!1&&(E.render(b,w,M,S),E.needsSwap!==!1&&(M=w,w=w===o?c:o))}if(m!==b.outputColorSpace||p!==b.toneMapping){m=b.outputColorSpace,p=b.toneMapping,f.defines={},ie.getTransfer(m)===me&&(f.defines.SRGB_TRANSFER="");let A=Xx[p];A&&(f.defines[A]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=M.texture,b.setRenderTarget(_),b.render(l,d),_=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),u.dispose(),f.dispose()}}var ud=new Cn,dd=new Hi(1,1),pd=new ra(1),md=new ls,gd=new Zo,xd=new sa,Xu=[],Yu=[],qu=new Float32Array(16),Ku=new Float32Array(9),Zu=new Float32Array(4);function Sr(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=Xu[i];if(r===void 0&&(r=new Float32Array(i),Xu[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function nn(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function sn(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function cc(s,t){let e=Yu[t];e===void 0&&(e=new Int32Array(t),Yu[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function qx(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Kx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(nn(e,t))return;s.uniform2fv(this.addr,t),sn(e,t)}}function Zx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(nn(e,t))return;s.uniform3fv(this.addr,t),sn(e,t)}}function Jx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(nn(e,t))return;s.uniform4fv(this.addr,t),sn(e,t)}}function $x(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(nn(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),sn(e,t)}else{if(nn(e,n))return;Zu.set(n),s.uniformMatrix2fv(this.addr,!1,Zu),sn(e,n)}}function jx(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(nn(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),sn(e,t)}else{if(nn(e,n))return;Ku.set(n),s.uniformMatrix3fv(this.addr,!1,Ku),sn(e,n)}}function Qx(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(nn(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),sn(e,t)}else{if(nn(e,n))return;qu.set(n),s.uniformMatrix4fv(this.addr,!1,qu),sn(e,n)}}function t2(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function e2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(nn(e,t))return;s.uniform2iv(this.addr,t),sn(e,t)}}function n2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(nn(e,t))return;s.uniform3iv(this.addr,t),sn(e,t)}}function i2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(nn(e,t))return;s.uniform4iv(this.addr,t),sn(e,t)}}function s2(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function r2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(nn(e,t))return;s.uniform2uiv(this.addr,t),sn(e,t)}}function a2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(nn(e,t))return;s.uniform3uiv(this.addr,t),sn(e,t)}}function o2(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(nn(e,t))return;s.uniform4uiv(this.addr,t),sn(e,t)}}function hc(s){return s.version===0&&(s.compareFunction=s0,s.needsUpdate=!0),s}function l2(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=hc(dd):r=ud,e.setTexture2D(t||r,i)}function c2(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||gd,i)}function h2(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=hc(pd):r=xd,e.setTextureCube(t||r,i)}function f2(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||md,i)}function u2(s){switch(s){case 5126:return qx;case 35664:return Kx;case 35665:return Zx;case 35666:return Jx;case 35674:return $x;case 35675:return jx;case 35676:return Qx;case 5124:case 35670:return t2;case 35667:case 35671:return e2;case 35668:case 35672:return n2;case 35669:case 35673:return i2;case 5125:return s2;case 36294:return r2;case 36295:return a2;case 36296:return o2;case 35678:case 36198:case 36298:case 36306:case 35682:return l2;case 35679:case 36299:case 36307:return c2;case 35680:case 36300:case 36308:case 36293:return h2;case 36289:case 36303:case 36311:case 36292:return f2}}function d2(s,t){s.uniform1fv(this.addr,t)}function p2(s,t){let e=Sr(t,this.size,2);s.uniform2fv(this.addr,e)}function m2(s,t){let e=Sr(t,this.size,3);s.uniform3fv(this.addr,e)}function g2(s,t){let e=Sr(t,this.size,4);s.uniform4fv(this.addr,e)}function x2(s,t){let e=Sr(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function _2(s,t){let e=Sr(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function v2(s,t){let e=Sr(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function y2(s,t){s.uniform1iv(this.addr,t)}function M2(s,t){s.uniform2iv(this.addr,t)}function b2(s,t){s.uniform3iv(this.addr,t)}function S2(s,t){s.uniform4iv(this.addr,t)}function w2(s,t){s.uniform1uiv(this.addr,t)}function T2(s,t){s.uniform2uiv(this.addr,t)}function E2(s,t){s.uniform3uiv(this.addr,t)}function A2(s,t){s.uniform4uiv(this.addr,t)}function R2(s,t,e){let n=this.cache,i=t.length,r=cc(e,i);nn(n,r)||(s.uniform1iv(this.addr,r),sn(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=hc(dd):a=ud;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function C2(s,t,e){let n=this.cache,i=t.length,r=cc(e,i);nn(n,r)||(s.uniform1iv(this.addr,r),sn(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||gd,r[a])}function I2(s,t,e){let n=this.cache,i=t.length,r=cc(e,i);nn(n,r)||(s.uniform1iv(this.addr,r),sn(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=hc(pd):a=xd;for(let o=0;o!==i;++o)e.setTextureCube(t[o]||a,r[o])}function P2(s,t,e){let n=this.cache,i=t.length,r=cc(e,i);nn(n,r)||(s.uniform1iv(this.addr,r),sn(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||md,r[a])}function L2(s){switch(s){case 5126:return d2;case 35664:return p2;case 35665:return m2;case 35666:return g2;case 35674:return x2;case 35675:return _2;case 35676:return v2;case 5124:case 35670:return y2;case 35667:case 35671:return M2;case 35668:case 35672:return b2;case 35669:case 35673:return S2;case 5125:return w2;case 36294:return T2;case 36295:return E2;case 36296:return A2;case 35678:case 36198:case 36298:case 36306:case 35682:return R2;case 35679:case 36299:case 36307:return C2;case 35680:case 36300:case 36308:case 36293:return I2;case 36289:case 36303:case 36311:case 36292:return P2}}var v0=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=u2(e.type)}},y0=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=L2(e.type)}},M0=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},x0=/(\w+)(\])?(\[|\.)?/g;function Ju(s,t){s.seq.push(t),s.map[t.id]=t}function z2(s,t,e){let n=s.name,i=n.length;for(x0.lastIndex=0;;){let r=x0.exec(n),a=x0.lastIndex,o=r[1],c=r[2]==="]",h=r[3];if(c&&(o=o|0),h===void 0||h==="["&&a+2===i){Ju(e,h===void 0?new v0(o,s,t):new y0(o,s,t));break}else{let f=e.map[o];f===void 0&&(f=new M0(o),Ju(e,f)),e=f}}}var Mr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),c=t.getUniformLocation(e,o.name);z2(o,c,this)}let i=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function $u(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var N2=37297,D2=0;function F2(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var ju=new qt;function O2(s){ie._getMatrix(ju,ie.workingColorSpace,s);let t=`mat3( ${ju.elements.map(e=>e.toFixed(4))} )`;switch(ie.getTransfer(s)){case Jr:return[t,"LinearTransferOETF"];case me:return[t,"sRGBTransferOETF"];default:return kt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Qu(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+F2(s.getShaderSource(t),o)}else return r}function U2(s,t){let e=O2(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var k2={[_a]:"Linear",[va]:"Reinhard",[ya]:"Cineon",[Ns]:"ACESFilmic",[ba]:"AgX",[Sa]:"Neutral",[Ma]:"Custom"};function B2(s,t){let e=k2[t];return e===void 0?(kt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var oc=new B;function H2(){ie.getLuminanceCoefficients(oc);let s=oc.x.toFixed(4),t=oc.y.toFixed(4),e=oc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function G2(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(za).join(`
`)}function W2(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function V2(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function za(s){return s!==""}function td(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ed(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var X2=/^[ \t]*#include +<([\w\d./]+)>/gm;function b0(s){return s.replace(X2,Y2)}function Y2(s,t){let e=ee[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return b0(e)}var q2=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function nd(s){return s.replace(q2,K2)}function K2(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function id(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}var Z2={[ga]:"SHADOWMAP_TYPE_PCF",[gr]:"SHADOWMAP_TYPE_VSM"};function J2(s){return Z2[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var $2={[_r]:"ENVMAP_MODE_REFRACTION"};function j2(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":$2[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Q2={[Kh]:"ENVMAP_BLENDING_MULTIPLY",[Mu]:"ENVMAP_BLENDING_MIX",[bu]:"ENVMAP_BLENDING_ADD"};function t_(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":Q2[s.combine]||"ENVMAP_BLENDING_NONE"}function e_(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,c=J2(e),h=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=j2(e),f=t_(e),l=G2(e),d=W2(r),m=i.createProgram(),p,x,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(za).join(`
`),p.length>0&&(p+=`
`),x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(za).join(`
`),x.length>0&&(x+=`
`)):(p=[id(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(za).join(`
`),x=[id(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==yi?"#define TONE_MAPPING":"",e.toneMapping!==yi?ee.tonemapping_pars_fragment:"",e.toneMapping!==yi?B2("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ee.colorspace_pars_fragment,U2("linearToOutputTexel",e.outputColorSpace),H2(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(za).join(`
`)),a=b0(a),a=td(a,e),a=ed(a,e),o=b0(o),o=td(o,e),o=ed(o,e),a=nd(a),o=nd(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,p=[l,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,x=["#define varying in",e.glslVersion===r0?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===r0?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);let _=g+p+a,v=g+x+o,y=$u(i,i.VERTEX_SHADER,_),b=$u(i,i.FRAGMENT_SHADER,v);i.attachShader(m,y),i.attachShader(m,b),e.index0AttributeName!==void 0?i.bindAttribLocation(m,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,"position"),i.linkProgram(m);function S(E){if(s.debug.checkShaderErrors){let R=i.getProgramInfoLog(m)||"",L=i.getShaderInfoLog(y)||"",N=i.getShaderInfoLog(b)||"",P=R.trim(),U=L.trim(),G=N.trim(),O=!0,W=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1)if(O=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,m,y,b);else{let V=Qu(i,y,"vertex"),$=Qu(i,b,"fragment");Yt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+P+`
`+V+`
`+$)}else P!==""?kt("WebGLProgram: Program Info Log:",P):(U===""||G==="")&&(W=!1);W&&(E.diagnostics={runnable:O,programLog:P,vertexShader:{log:U,prefix:p},fragmentShader:{log:G,prefix:x}})}i.deleteShader(y),i.deleteShader(b),M=new Mr(i,m),w=V2(i,m)}let M;this.getUniforms=function(){return M===void 0&&S(this),M};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let A=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return A===!1&&(A=i.getProgramParameter(m,N2)),A},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=D2++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=y,this.fragmentShader=b,this}var n_=0,S0=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new w0(t),e.set(t,n)),n}},w0=class{constructor(t){this.id=n_++,this.code=t,this.usedTimes=0}};function i_(s){return s===ms||s===Ca||s===Ia}function s_(s,t,e,n,i,r){let a=new jr,o=new S0,c=new Set,h=[],u=new Map,f=n.logarithmicDepthBuffer,l={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(M){return c.add(M),M===0?"uv":`uv${M}`}function m(M,w,A,E,R,L){let N=E.fog,P=R.geometry,U=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?E.environment:null,G=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap,O=t.get(M.envMap||U,G),W=l[M.type],V=n.precision;M.precision!==null&&(V=n.getMaxPrecision(M.precision),V!==M.precision&&kt("WebGLProgram.getParameters:",M.precision,"not supported, using",V,"instead."));let $=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,J=$!==void 0?$.length:0,pt=0;P.morphAttributes.position!==void 0&&(pt=1),P.morphAttributes.normal!==void 0&&(pt=2),P.morphAttributes.color!==void 0&&(pt=3);let Ft,j,xt,bt;if(W){let _t=bi[W];Ft=_t.vertexShader,j=_t.fragmentShader}else{Ft=M.vertexShader,j=M.fragmentShader;let _t=o.getVertexShaderStage(M),Me=o.getFragmentShaderStage(M);o.update(M,_t,Me),xt=_t.id,bt=Me.id}let Dt=s.getRenderTarget(),mt=s.state.buffers.depth.getReversed(),Kt=R.isInstancedMesh===!0,Ue=R.isBatchedMesh===!0,Ht=!!M.map,ye=!!M.matcap,Ee=!!O,re=Ee&&O.isPMREMTexture===!0,mn=!!M.aoMap,Qe=!!M.lightMap,zn=!!M.bumpMap&&M.wireframe===!1,ke=!!M.normalMap,di=!!M.displacementMap,an=!!M.emissiveMap,Vn=!!M.metalnessMap,Xn=!!M.roughnessMap,Yn=M.anisotropy>0,H=M.clearcoat>0,qn=M.diffuseRoughness>0,Fe=M.dispersion>0,Oe=M.retroreflectivity>0,gt=M.iridescence>0,tn=M.sheen>0,Ut=M.transmission>0,Zt=Yn&&!!M.anisotropyMap,z=H&&!!M.clearcoatMap,C=H&&!!M.clearcoatNormalMap,Y=H&&!!M.clearcoatRoughnessMap,it=qn&&!!M.diffuseRoughnessMap,nt=gt&&!!M.iridescenceMap,at=gt&&!!M.iridescenceThicknessMap,ut=tn&&!!M.sheenColorMap,Q=tn&&!!M.sheenRoughnessMap,tt=!!M.specularMap,lt=!!M.specularColorMap,F=!!M.specularIntensityMap,et=Ut&&!!M.transmissionMap,Z=Ut&&!!M.thicknessMap,ct=!!M.gradientMap,rt=!!M.alphaMap,ot=M.alphaTest>0,Pt=!!M.alphaHash,te=!!M.extensions,st=yi;M.toneMapped&&(Dt===null||Dt.isXRRenderTarget===!0)&&(st=s.toneMapping);let Ot=re?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,jt={shaderID:W,shaderType:M.type,shaderName:M.name,vertexShader:Ft,fragmentShader:j,defines:M.defines,customVertexShaderID:xt,customFragmentShaderID:bt,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:V,batching:Ue,batchingColor:Ue&&R._colorsTexture!==null,instancing:Kt,instancingColor:Kt&&R.instanceColor!==null,instancingMorph:Kt&&R.morphTexture!==null,outputColorSpace:Dt===null?s.outputColorSpace:Dt.isXRRenderTarget===!0?Dt.texture.colorSpace:ie.workingColorSpace,alphaToCoverage:!!M.alphaToCoverage,map:Ht,matcap:ye,envMap:Ee,envMapMode:Ee&&O.mapping,envMapPMREM:re,envMapMaxLod:re?Ot.length-1:null,envMapSize:re?Ot[0].width:null,aoMap:mn,lightMap:Qe,bumpMap:zn,normalMap:ke,displacementMap:di,emissiveMap:an,normalMapObjectSpace:ke&&M.normalMapType===Tu,normalMapTangentSpace:ke&&M.normalMapType===rc,packedNormalMap:ke&&M.normalMapType===rc&&i_(M.normalMap.format),metalnessMap:Vn,roughnessMap:Xn,anisotropy:Yn,anisotropyMap:Zt,clearcoat:H,clearcoatMap:z,clearcoatNormalMap:C,clearcoatRoughnessMap:Y,diffuseRoughness:qn,diffuseRoughnessMap:it,dispersion:Fe,retroreflection:Oe,iridescence:gt,iridescenceMap:nt,iridescenceThicknessMap:at,sheen:tn,sheenColorMap:ut,sheenRoughnessMap:Q,specularMap:tt,specularColorMap:lt,specularIntensityMap:F,transmission:Ut,transmissionMap:et,thicknessMap:Z,gradientMap:ct,opaque:M.transparent===!1&&M.blending===xr&&M.alphaToCoverage===!1,alphaMap:rt,alphaTest:ot,alphaHash:Pt,combine:M.combine,mapUv:Ht&&d(M.map.channel),aoMapUv:mn&&d(M.aoMap.channel),lightMapUv:Qe&&d(M.lightMap.channel),bumpMapUv:zn&&d(M.bumpMap.channel),normalMapUv:ke&&d(M.normalMap.channel),displacementMapUv:di&&d(M.displacementMap.channel),emissiveMapUv:an&&d(M.emissiveMap.channel),metalnessMapUv:Vn&&d(M.metalnessMap.channel),roughnessMapUv:Xn&&d(M.roughnessMap.channel),anisotropyMapUv:Zt&&d(M.anisotropyMap.channel),clearcoatMapUv:z&&d(M.clearcoatMap.channel),clearcoatNormalMapUv:C&&d(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Y&&d(M.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:it&&d(M.diffuseRoughnessMap.channel),iridescenceMapUv:nt&&d(M.iridescenceMap.channel),iridescenceThicknessMapUv:at&&d(M.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&d(M.sheenColorMap.channel),sheenRoughnessMapUv:Q&&d(M.sheenRoughnessMap.channel),specularMapUv:tt&&d(M.specularMap.channel),specularColorMapUv:lt&&d(M.specularColorMap.channel),specularIntensityMapUv:F&&d(M.specularIntensityMap.channel),transmissionMapUv:et&&d(M.transmissionMap.channel),thicknessMapUv:Z&&d(M.thicknessMap.channel),alphaMapUv:rt&&d(M.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(ke||Yn),vertexNormals:!!P.attributes.normal,vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!P.attributes.uv&&(Ht||rt),fog:!!N,useFog:M.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:M.wireframe===!1&&(M.flatShading===!0||P.attributes.normal===void 0&&ke===!1&&(M.isMeshLambertMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isMeshPhysicalMaterial)),sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:mt,skinning:R.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:J,morphTextureStride:pt,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numLightProbeGrids:L.filter(_t=>_t.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:M.dithering,shadowMapEnabled:s.shadowMap.enabled&&A.length>0,shadowMapType:s.shadowMap.type,toneMapping:st,decodeVideoTexture:Ht&&M.map.isVideoTexture===!0&&ie.getTransfer(M.map.colorSpace)===me,decodeVideoTextureEmissive:an&&M.emissiveMap.isVideoTexture===!0&&ie.getTransfer(M.emissiveMap.colorSpace)===me,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===bn,flipSided:M.side===xn,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:te&&M.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(te&&M.extensions.multiDraw===!0||Ue)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return jt.vertexUv1s=c.has(1),jt.vertexUv2s=c.has(2),jt.vertexUv3s=c.has(3),c.clear(),jt}function p(M){let w=[];if(M.shaderID?w.push(M.shaderID):(w.push(M.customVertexShaderID),w.push(M.customFragmentShaderID)),M.defines!==void 0)for(let A in M.defines)w.push(A),w.push(M.defines[A]);return M.isRawShaderMaterial===!1&&(x(w,M),g(w,M),w.push(s.outputColorSpace)),w.push(M.customProgramCacheKey),w.join()}function x(M,w){M.push(w.precision),M.push(w.outputColorSpace),M.push(w.envMapMode),M.push(w.envMapPMREM),M.push(w.envMapMaxLod),M.push(w.envMapSize),M.push(w.mapUv),M.push(w.alphaMapUv),M.push(w.lightMapUv),M.push(w.aoMapUv),M.push(w.bumpMapUv),M.push(w.normalMapUv),M.push(w.displacementMapUv),M.push(w.emissiveMapUv),M.push(w.metalnessMapUv),M.push(w.roughnessMapUv),M.push(w.anisotropyMapUv),M.push(w.clearcoatMapUv),M.push(w.clearcoatNormalMapUv),M.push(w.clearcoatRoughnessMapUv),M.push(w.diffuseRoughnessMapUv),M.push(w.iridescenceMapUv),M.push(w.iridescenceThicknessMapUv),M.push(w.sheenColorMapUv),M.push(w.sheenRoughnessMapUv),M.push(w.specularMapUv),M.push(w.specularColorMapUv),M.push(w.specularIntensityMapUv),M.push(w.transmissionMapUv),M.push(w.thicknessMapUv),M.push(w.combine),M.push(w.fogExp2),M.push(w.sizeAttenuation),M.push(w.morphTargetsCount),M.push(w.numSunLights),M.push(w.numDirLights),M.push(w.numPointLights),M.push(w.numSpotLights),M.push(w.numSpotLightMaps),M.push(w.numHemiLights),M.push(w.numRectAreaLights),M.push(w.numSunLightShadows),M.push(w.numDirLightShadows),M.push(w.numPointLightShadows),M.push(w.numSpotLightShadows),M.push(w.numSpotLightShadowsWithMaps),M.push(w.numLightProbes),M.push(w.numLightProbeGrids),M.push(w.shadowMapType),M.push(w.toneMapping),M.push(w.numClippingPlanes),M.push(w.numClipIntersection),M.push(w.depthPacking)}function g(M,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),M.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),M.push(a.mask)}function _(M){let w=l[M.type],A;if(w){let E=bi[w];A=Ki.clone(E.uniforms)}else A=M.uniforms;return A}function v(M,w){let A=u.get(w);return A!==void 0?++A.usedTimes:(A=new e_(s,w,M,i),h.push(A),u.set(w,A)),A}function y(M){if(--M.usedTimes===0){let w=h.indexOf(M);h[w]=h[h.length-1],h.pop(),u.delete(M.cacheKey),M.destroy()}}function b(M){o.remove(M)}function S(){o.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:_,acquireProgram:v,releaseProgram:y,releaseShaderCache:b,programs:h,dispose:S}}function r_(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,c){s.get(a)[o]=c}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function a_(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function sd(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function rd(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(l){let d=0;return l.isInstancedMesh&&(d+=2),l.isSkinnedMesh&&(d+=1),d}function o(l,d,m,p,x,g){let _=s[t];return _===void 0?(_={id:l.id,object:l,geometry:d,material:m,materialVariant:a(l),groupOrder:p,renderOrder:l.renderOrder,z:x,group:g},s[t]=_):(_.id=l.id,_.object=l,_.geometry=d,_.material=m,_.materialVariant=a(l),_.groupOrder=p,_.renderOrder=l.renderOrder,_.z=x,_.group=g),t++,_}function c(l,d,m,p,x,g,_){_.reversedDepth===!0&&(x=-x);let v=o(l,d,m,p,x,g);m.transmission>0?n.push(v):m.transparent===!0?i.push(v):e.push(v)}function h(l,d,m,p,x,g){let _=o(l,d,m,p,x,g);m.transmission>0?n.unshift(_):m.transparent===!0?i.unshift(_):e.unshift(_)}function u(l,d){e.length>1&&e.sort(l||a_),n.length>1&&n.sort(d||sd),i.length>1&&i.sort(d||sd)}function f(){for(let l=t,d=s.length;l<d;l++){let m=s[l];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:c,unshift:h,finish:f,sort:u}}function o_(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new rd,s.set(n,[a])):i>=r.length?(a=new rd,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function l_(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new B,color:new ft};break;case"SpotLight":e={position:new B,direction:new B,color:new ft,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new B,color:new ft,distance:0,decay:0};break;case"HemisphereLight":e={direction:new B,skyColor:new ft,groundColor:new ft};break;case"RectAreaLight":e={color:new ft,position:new B,halfWidth:new B,halfHeight:new B};break}return s[t.id]=e,e}}}function c_(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Nt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Nt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Nt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var h_=0;function f_(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function u_(s){let t=new l_,e=c_(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)n.probe.push(new B);let i=new B,r=new de,a=new de;function o(h){let u=0,f=0,l=0;for(let L=0;L<9;L++)n.probe[L].set(0,0,0);let d=0,m=0,p=0,x=0,g=0,_=0,v=0,y=0,b=0,S=0,M=0,w=0,A=0,E=0;h.sort(f_);for(let L=0,N=h.length;L<N;L++){let P=h[L],U=P.color,G=P.intensity,O=P.distance,W=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===ms?W=P.shadow.map.texture:W=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)u+=U.r*G,f+=U.g*G,l+=U.b*G;else if(P.isLightProbe){for(let V=0;V<9;V++)n.probe[V].addScaledVector(P.sh.coefficients[V],G);E++}else if(P.isSunLight){let V=t.get(P);if(V.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let $=P.shadow,J=e.get(P);J.shadowIntensity=$.intensity,J.shadowBias=$.bias,J.shadowNormalBias=$.normalBias,J.shadowRadius=$.radius,J.shadowMapSize.copy($.mapSize).multiply($.getFrameExtents()),n.sunShadow[m]=J,n.sunShadowMap[m]=W;let pt=$.getViewportCount();for(let Ft=0;Ft<pt;Ft++)n.sunShadowMatrix[p+Ft]=$.getMatrix(Ft),n.sunShadowCascade[p+Ft]=$._cascadeData[Ft];p+=pt,m++}n.sun[d]=V,d++}else if(P.isDirectionalLight){let V=t.get(P);if(V.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let $=P.shadow,J=e.get(P);J.shadowIntensity=$.intensity,J.shadowBias=$.bias,J.shadowNormalBias=$.normalBias,J.shadowRadius=$.radius,J.shadowMapSize=$.mapSize,n.directionalShadow[x]=J,n.directionalShadowMap[x]=W,n.directionalShadowMatrix[x]=P.shadow.matrix,b++}n.directional[x]=V,x++}else if(P.isSpotLight){let V=t.get(P);V.position.setFromMatrixPosition(P.matrixWorld),V.color.copy(U).multiplyScalar(G),V.distance=O,V.coneCos=Math.cos(P.angle),V.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),V.decay=P.decay,n.spot[_]=V;let $=P.shadow;if(P.map&&(n.spotLightMap[w]=P.map,w++,$.updateMatrices(P),P.castShadow&&A++),n.spotLightMatrix[_]=$.matrix,P.castShadow){let J=e.get(P);J.shadowIntensity=$.intensity,J.shadowBias=$.bias,J.shadowNormalBias=$.normalBias,J.shadowRadius=$.radius,J.shadowMapSize=$.mapSize,n.spotShadow[_]=J,n.spotShadowMap[_]=W,M++}_++}else if(P.isRectAreaLight){let V=t.get(P);V.color.copy(U).multiplyScalar(G),V.halfWidth.set(P.width*.5,0,0),V.halfHeight.set(0,P.height*.5,0),n.rectArea[v]=V,v++}else if(P.isPointLight){let V=t.get(P);if(V.color.copy(P.color).multiplyScalar(P.intensity),V.distance=P.distance,V.decay=P.decay,P.castShadow){let $=P.shadow,J=e.get(P);J.shadowIntensity=$.intensity,J.shadowBias=$.bias,J.shadowNormalBias=$.normalBias,J.shadowRadius=$.radius,J.shadowMapSize=$.mapSize,J.shadowCameraNear=$.camera.near,J.shadowCameraFar=$.camera.far,n.pointShadow[g]=J,n.pointShadowMap[g]=W,n.pointShadowMatrix[g]=P.shadow.matrix,S++}n.point[g]=V,g++}else if(P.isHemisphereLight){let V=t.get(P);V.skyColor.copy(P.color).multiplyScalar(G),V.groundColor.copy(P.groundColor).multiplyScalar(G),n.hemi[y]=V,y++}}v>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=vt.LTC_FLOAT_1,n.rectAreaLTC2=vt.LTC_FLOAT_2):(n.rectAreaLTC1=vt.LTC_HALF_1,n.rectAreaLTC2=vt.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=f,n.ambient[2]=l;let R=n.hash;(R.sunLength!==d||R.directionalLength!==x||R.pointLength!==g||R.spotLength!==_||R.rectAreaLength!==v||R.hemiLength!==y||R.numSunShadows!==m||R.numDirectionalShadows!==b||R.numPointShadows!==S||R.numSpotShadows!==M||R.numSpotMaps!==w||R.numLightProbes!==E)&&(n.sun.length=d,n.directional.length=x,n.spot.length=_,n.rectArea.length=v,n.point.length=g,n.hemi.length=y,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=p,n.sunShadowCascade.length=p,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.directionalShadowMatrix.length=b,n.pointShadow.length=S,n.pointShadowMap.length=S,n.pointShadowMatrix.length=S,n.spotShadow.length=M,n.spotShadowMap.length=M,n.spotLightMatrix.length=M+w-A,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=E,R.sunLength=d,R.directionalLength=x,R.pointLength=g,R.spotLength=_,R.rectAreaLength=v,R.hemiLength=y,R.numSunShadows=m,R.numDirectionalShadows=b,R.numPointShadows=S,R.numSpotShadows=M,R.numSpotMaps=w,R.numLightProbes=E,n.version=h_++)}function c(h,u){let f=0,l=0,d=0,m=0,p=0,x=0,g=u.matrixWorldInverse;for(let _=0,v=h.length;_<v;_++){let y=h[_];if(y.isSunLight){let b=n.sun[f];b.direction.setFromMatrixPosition(y.matrixWorld),b.direction.transformDirection(g),f++}else if(y.isDirectionalLight){let b=n.directional[l];b.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(i),b.direction.transformDirection(g),l++}else if(y.isSpotLight){let b=n.spot[m];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(g),b.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(i),b.direction.transformDirection(g),m++}else if(y.isRectAreaLight){let b=n.rectArea[p];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(g),a.identity(),r.copy(y.matrixWorld),r.premultiply(g),a.extractRotation(r),b.halfWidth.set(y.width*.5,0,0),b.halfHeight.set(0,y.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),p++}else if(y.isPointLight){let b=n.point[d];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(g),d++}else if(y.isHemisphereLight){let b=n.hemi[x];b.direction.setFromMatrixPosition(y.matrixWorld),b.direction.transformDirection(g),x++}}}return{setup:o,setupView:c,state:n}}function ad(s){let t=new u_(s),e=[],n=[],i=[];function r(f){u.camera=f,e.length=0,n.length=0,i.length=0}function a(f){f.isLightProbeGrid?i.push(f):e.push(f)}function o(f){n.push(f)}function c(){t.setup(e),i.sort((f,l)=>f.priority-l.priority||f.id-l.id)}function h(f){t.setupView(e,f)}let u={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:h,pushLight:a,pushShadow:o}}function d_(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new ad(s),t.set(i,[o])):r>=a.length?(o=new ad(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var p_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,m_=`uniform sampler2D shadow_pass;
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
}`,g_=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],x_=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],od=new de,La=new B,_0=new B;function __(s,t,e){let n=new hs,i=new Nt,r=new Nt,a=new be,o=new nl,c=new il,h={},u=e.maxTextureSize,f={[ai]:xn,[xn]:ai,[bn]:bn},l=new _e({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Nt},radius:{value:4}},vertexShader:p_,fragmentShader:m_}),d=l.clone();d.defines.HORIZONTAL_PASS=1;let m=new Le;m.setAttribute("position",new We(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let p=new Se(m,l),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ga;let g=this.type;this.render=function(S,M,w){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||S.length===0)return;this.type===gl&&(kt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ga);let A=s.getRenderTarget(),E=s.getActiveCubeFace(),R=s.getActiveMipmapLevel(),L=s.state;L.setBlending(Wi),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let N=g!==this.type;N&&M.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(U=>U.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,U=S.length;P<U;P++){let G=S[P],O=G.shadow;if(O===void 0){kt("WebGLShadowMap:",G,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;i.copy(O.mapSize);let W=O.getFrameExtents();i.multiply(W),r.copy(O.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(r.x=Math.floor(u/W.x),i.x=r.x*W.x,O.mapSize.x=r.x),i.y>u&&(r.y=Math.floor(u/W.y),i.y=r.y*W.y,O.mapSize.y=r.y));let V=s.state.buffers.depth.getReversed();if(O.camera._reversedDepth=V,O.map===null||N===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===gr){if(G.isPointLight){kt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new Ve(i.x,i.y,{format:ms,type:$e,minFilter:Xe,magFilter:Xe,generateMipmaps:!1}),O.map.texture.name=G.name+".shadowMap",O.map.depthTexture=new Hi(i.x,i.y,$n),O.map.depthTexture.name=G.name+".shadowMapDepth",O.map.depthTexture.format=Oi,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=fn,O.map.depthTexture.magFilter=fn}else G.isPointLight?(O.map=new Na(i.x),O.map.depthTexture=new ra(i.x,oi)):(O.map=new Ve(i.x,i.y),O.map.depthTexture=new Hi(i.x,i.y,oi)),O.map.depthTexture.name=G.name+".shadowMap",O.map.depthTexture.format=Oi,this.type===ga?(O.map.depthTexture.compareFunction=V?i0:n0,O.map.depthTexture.minFilter=Xe,O.map.depthTexture.magFilter=Xe):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=fn,O.map.depthTexture.magFilter=fn);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==i.x||O.map.height!==i.y)&&O.map.setSize(i.x,i.y);let $=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();G.isPointLight!==!0&&O.updateMatrices(G,w);let J=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:w.layers;for(let pt=0;pt<$;pt++){let Ft=O.getCamera(pt);if(G.isPointLight){let j=O.camera,xt=O.matrix,bt=G.distance||j.far;bt!==j.far&&(j.far=bt,j.updateProjectionMatrix()),La.setFromMatrixPosition(G.matrixWorld),j.position.copy(La),_0.copy(j.position),_0.add(g_[pt]),j.up.copy(x_[pt]),j.lookAt(_0),j.updateMatrixWorld(),xt.makeTranslation(-La.x,-La.y,-La.z),od.multiplyMatrices(j.projectionMatrix,j.matrixWorldInverse),O._frustum.setFromProjectionMatrix(od,j.coordinateSystem,j.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)s.setRenderTarget(O.map,pt),s.clear();else{pt===0&&(s.setRenderTarget(O.map),s.clear());let j=O.getViewport(pt);a.set(r.x*j.x,r.y*j.y,r.x*j.z,r.y*j.w),L.viewport(a)}n=O.getFrustum(pt),y(M,w,Ft,G,J,this.type)}O.isPointLightShadow!==!0&&this.type===gr&&_(O,w),O.needsUpdate=!1}g=this.type,x.needsUpdate=!1,s.setRenderTarget(A,E,R)};function _(S,M){let w=t.update(p);l.defines.VSM_SAMPLES!==S.blurSamples&&(l.defines.VSM_SAMPLES=S.blurSamples,d.defines.VSM_SAMPLES=S.blurSamples,l.needsUpdate=!0,d.needsUpdate=!0),S.mapPass===null?S.mapPass=new Ve(i.x,i.y,{format:ms,type:$e}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),l.uniforms.shadow_pass.value=S.map.depthTexture,l.uniforms.resolution.value.set(S.map.width,S.map.height),l.uniforms.radius.value=S.radius,s.setRenderTarget(S.mapPass),s.clear(),s.renderBufferDirect(M,null,w,l,p,null),d.uniforms.shadow_pass.value=S.mapPass.texture,d.uniforms.resolution.value.set(S.map.width,S.map.height),d.uniforms.radius.value=S.radius,s.setRenderTarget(S.map),s.clear(),s.renderBufferDirect(M,null,w,d,p,null)}function v(S,M,w,A){let E=null,R=w.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(R!==void 0)E=R;else if(E=w.isPointLight===!0?c:o,s.localClippingEnabled&&M.clipShadows===!0&&Array.isArray(M.clippingPlanes)&&M.clippingPlanes.length!==0||M.displacementMap&&M.displacementScale!==0||M.alphaMap&&M.alphaTest>0||M.map&&M.alphaTest>0||M.alphaToCoverage===!0){let L=E.uuid,N=M.uuid,P=h[L];P===void 0&&(P={},h[L]=P);let U=P[N];U===void 0&&(U=E.clone(),P[N]=U,M.addEventListener("dispose",b)),E=U}if(E.visible=M.visible,E.wireframe=M.wireframe,A===gr?E.side=M.shadowSide!==null?M.shadowSide:M.side:E.side=M.shadowSide!==null?M.shadowSide:f[M.side],E.alphaMap=M.alphaMap,E.alphaTest=M.alphaToCoverage===!0?.5:M.alphaTest,E.map=M.map,E.clipShadows=M.clipShadows,E.clippingPlanes=M.clippingPlanes,E.clipIntersection=M.clipIntersection,E.displacementMap=M.displacementMap,E.displacementScale=M.displacementScale,E.displacementBias=M.displacementBias,E.wireframeLinewidth=M.wireframeLinewidth,E.linewidth=M.linewidth,w.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let L=s.properties.get(E);L.light=w}return E}function y(S,M,w,A,E,R){if(S.visible===!1)return;if(S.layers.test(E)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&R===gr)&&(!S.frustumCulled||S.intersectsFrustum(n))){S.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,S.matrixWorld);let P=t.update(S),U=S.material;if(Array.isArray(U)){let G=P.groups;for(let O=0,W=G.length;O<W;O++){let V=G[O],$=U[V.materialIndex];if($&&$.visible){let J=v(S,$,A,R);S.onBeforeShadow(s,S,M,w,P,J,V),s.renderBufferDirect(w,null,P,J,S,V),S.onAfterShadow(s,S,M,w,P,J,V)}}}else if(U.visible){let G=v(S,U,A,R);S.onBeforeShadow(s,S,M,w,P,G,null),s.renderBufferDirect(w,null,P,G,S,null),S.onAfterShadow(s,S,M,w,P,G,null)}}let N=S.children;for(let P=0,U=N.length;P<U;P++)y(N[P],M,w,A,E,R)}function b(S){S.target.removeEventListener("dispose",b);for(let w in h){let A=h[w],E=S.target.uuid;E in A&&(A[E].dispose(),delete A[E])}}}function v_(s,t){function e(){let F=!1,et=new be,Z=null,ct=new be(0,0,0,0);return{setMask:function(rt){Z!==rt&&!F&&(s.colorMask(rt,rt,rt,rt),Z=rt)},setLocked:function(rt){F=rt},setClear:function(rt,ot,Pt,te,st){st===!0&&(rt*=te,ot*=te,Pt*=te),et.set(rt,ot,Pt,te),ct.equals(et)===!1&&(s.clearColor(rt,ot,Pt,te),ct.copy(et))},reset:function(){F=!1,Z=null,ct.set(-1,0,0,0)}}}function n(){let F=!1,et=!1,Z=null,ct=null,rt=null;return{setReversed:function(ot){if(et!==ot){let Pt=t.get("EXT_clip_control");ot?Pt.clipControlEXT(Pt.LOWER_LEFT_EXT,Pt.ZERO_TO_ONE_EXT):Pt.clipControlEXT(Pt.LOWER_LEFT_EXT,Pt.NEGATIVE_ONE_TO_ONE_EXT),et=ot;let te=rt;rt=null,this.setClear(te)}},getReversed:function(){return et},setTest:function(ot){ot?mt(s.DEPTH_TEST):Kt(s.DEPTH_TEST)},setMask:function(ot){Z!==ot&&!F&&(s.depthMask(ot),Z=ot)},setFunc:function(ot){if(et&&(ot=Fu[ot]),ct!==ot){switch(ot){case Oo:s.depthFunc(s.NEVER);break;case Uo:s.depthFunc(s.ALWAYS);break;case ko:s.depthFunc(s.LESS);break;case rr:s.depthFunc(s.LEQUAL);break;case Bo:s.depthFunc(s.EQUAL);break;case Ho:s.depthFunc(s.GEQUAL);break;case Go:s.depthFunc(s.GREATER);break;case Wo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ct=ot}},setLocked:function(ot){F=ot},setClear:function(ot){rt!==ot&&(rt=ot,et&&(ot=1-ot),s.clearDepth(ot))},reset:function(){F=!1,Z=null,ct=null,rt=null,et=!1}}}function i(){let F=!1,et=null,Z=null,ct=null,rt=null,ot=null,Pt=null,te=null,st=null;return{setTest:function(Ot){F||(Ot?mt(s.STENCIL_TEST):Kt(s.STENCIL_TEST))},setMask:function(Ot){et!==Ot&&!F&&(s.stencilMask(Ot),et=Ot)},setFunc:function(Ot,jt,_t){(Z!==Ot||ct!==jt||rt!==_t)&&(s.stencilFunc(Ot,jt,_t),Z=Ot,ct=jt,rt=_t)},setOp:function(Ot,jt,_t){(ot!==Ot||Pt!==jt||te!==_t)&&(s.stencilOp(Ot,jt,_t),ot=Ot,Pt=jt,te=_t)},setLocked:function(Ot){F=Ot},setClear:function(Ot){st!==Ot&&(s.clearStencil(Ot),st=Ot)},reset:function(){F=!1,et=null,Z=null,ct=null,rt=null,ot=null,Pt=null,te=null,st=null}}}let r=new e,a=new n,o=new i,c={},h=new WeakMap,u={},f={},l={},d=new WeakMap,m=[],p=null,x=!1,g=null,_=null,v=null,y=null,b=null,S=null,M=null,w=new ft(0,0,0),A=0,E=!1,R=null,L=null,N=null,P=null,U=null,G=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,W=0,V=s.getParameter(s.VERSION);V.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec(V)[1]),O=W>=1):V.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),O=W>=2);let $=null,J={},pt=s.getParameter(s.SCISSOR_BOX),Ft=s.getParameter(s.VIEWPORT),j=new be().fromArray(pt),xt=new be().fromArray(Ft);function bt(F,et,Z,ct){let rt=new Uint8Array(4),ot=s.createTexture();s.bindTexture(F,ot),s.texParameteri(F,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(F,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Pt=0;Pt<Z;Pt++)F===s.TEXTURE_3D||F===s.TEXTURE_2D_ARRAY?s.texImage3D(et,0,s.RGBA,1,1,ct,0,s.RGBA,s.UNSIGNED_BYTE,rt):s.texImage2D(et+Pt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,rt);return ot}let Dt={};Dt[s.TEXTURE_2D]=bt(s.TEXTURE_2D,s.TEXTURE_2D,1),Dt[s.TEXTURE_CUBE_MAP]=bt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Dt[s.TEXTURE_2D_ARRAY]=bt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Dt[s.TEXTURE_3D]=bt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),mt(s.DEPTH_TEST),a.setFunc(rr),zn(!1),ke(Wh),mt(s.CULL_FACE),mn(Wi);function mt(F){u[F]!==!0&&(s.enable(F),u[F]=!0)}function Kt(F){u[F]!==!1&&(s.disable(F),u[F]=!1)}function Ue(F,et){return l[F]!==et?(s.bindFramebuffer(F,et),l[F]=et,F===s.DRAW_FRAMEBUFFER&&(l[s.FRAMEBUFFER]=et),F===s.FRAMEBUFFER&&(l[s.DRAW_FRAMEBUFFER]=et),!0):!1}function Ht(F,et){let Z=m,ct=!1;if(F){Z=d.get(et),Z===void 0&&(Z=[],d.set(et,Z));let rt=F.textures;if(Z.length!==rt.length||Z[0]!==s.COLOR_ATTACHMENT0){for(let ot=0,Pt=rt.length;ot<Pt;ot++)Z[ot]=s.COLOR_ATTACHMENT0+ot;Z.length=rt.length,ct=!0}}else Z[0]!==s.BACK&&(Z[0]=s.BACK,ct=!0);ct&&s.drawBuffers(Z)}function ye(F){return p!==F?(s.useProgram(F),p=F,!0):!1}let Ee={[Xi]:s.FUNC_ADD,[ou]:s.FUNC_SUBTRACT,[lu]:s.FUNC_REVERSE_SUBTRACT};Ee[cu]=s.MIN,Ee[hu]=s.MAX;let re={[xa]:s.ZERO,[_l]:s.ONE,[fu]:s.SRC_COLOR,[Yh]:s.SRC_ALPHA,[gu]:s.SRC_ALPHA_SATURATE,[vl]:s.DST_COLOR,[du]:s.DST_ALPHA,[uu]:s.ONE_MINUS_SRC_COLOR,[qh]:s.ONE_MINUS_SRC_ALPHA,[mu]:s.ONE_MINUS_DST_COLOR,[pu]:s.ONE_MINUS_DST_ALPHA,[xu]:s.CONSTANT_COLOR,[_u]:s.ONE_MINUS_CONSTANT_COLOR,[vu]:s.CONSTANT_ALPHA,[yu]:s.ONE_MINUS_CONSTANT_ALPHA};function mn(F,et,Z,ct,rt,ot,Pt,te,st,Ot){if(F===Wi){x===!0&&(Kt(s.BLEND),x=!1);return}if(x===!1&&(mt(s.BLEND),x=!0),F!==xl){if(F!==g||Ot!==E){if((_!==Xi||b!==Xi)&&(s.blendEquation(s.FUNC_ADD),_=Xi,b=Xi),Ot)switch(F){case xr:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Vi:s.blendFunc(s.ONE,s.ONE);break;case Vh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Xh:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Yt("WebGLState: Invalid blending: ",F);break}else switch(F){case xr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Vi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Vh:Yt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Xh:Yt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Yt("WebGLState: Invalid blending: ",F);break}v=null,y=null,S=null,M=null,w.set(0,0,0),A=0,g=F,E=Ot}return}rt=rt||et,ot=ot||Z,Pt=Pt||ct,(et!==_||rt!==b)&&(s.blendEquationSeparate(Ee[et],Ee[rt]),_=et,b=rt),(Z!==v||ct!==y||ot!==S||Pt!==M)&&(s.blendFuncSeparate(re[Z],re[ct],re[ot],re[Pt]),v=Z,y=ct,S=ot,M=Pt),(te.equals(w)===!1||st!==A)&&(s.blendColor(te.r,te.g,te.b,st),w.copy(te),A=st),g=F,E=!1}function Qe(F,et){F.side===bn?Kt(s.CULL_FACE):mt(s.CULL_FACE);let Z=F.side===xn;et&&(Z=!Z),zn(Z),F.blending===xr&&F.transparent===!1?mn(Wi):mn(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);let ct=F.stencilWrite;o.setTest(ct),ct&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),an(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?mt(s.SAMPLE_ALPHA_TO_COVERAGE):Kt(s.SAMPLE_ALPHA_TO_COVERAGE)}function zn(F){R!==F&&(F?s.frontFace(s.CW):s.frontFace(s.CCW),R=F)}function ke(F){F!==ru?(mt(s.CULL_FACE),F!==L&&(F===Wh?s.cullFace(s.BACK):F===au?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Kt(s.CULL_FACE),L=F}function di(F){F!==N&&(O&&s.lineWidth(F),N=F)}function an(F,et,Z){F?(mt(s.POLYGON_OFFSET_FILL),(P!==et||U!==Z)&&(P=et,U=Z,a.getReversed()&&(et=-et,Z=-Z),s.polygonOffset(et,Z))):Kt(s.POLYGON_OFFSET_FILL)}function Vn(F){F?mt(s.SCISSOR_TEST):Kt(s.SCISSOR_TEST)}function Xn(F){F===void 0&&(F=s.TEXTURE0+G-1),$!==F&&(s.activeTexture(F),$=F)}function Yn(F,et,Z){Z===void 0&&($===null?Z=s.TEXTURE0+G-1:Z=$);let ct=J[Z];ct===void 0&&(ct={type:void 0,texture:void 0},J[Z]=ct),(ct.type!==F||ct.texture!==et)&&($!==Z&&(s.activeTexture(Z),$=Z),s.bindTexture(F,et||Dt[F]),ct.type=F,ct.texture=et)}function H(){let F=J[$];F!==void 0&&F.type!==void 0&&(s.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function qn(){try{s.compressedTexImage2D(...arguments)}catch(F){Yt("WebGLState:",F)}}function Fe(){try{s.compressedTexImage3D(...arguments)}catch(F){Yt("WebGLState:",F)}}function Oe(){try{s.texSubImage2D(...arguments)}catch(F){Yt("WebGLState:",F)}}function gt(){try{s.texSubImage3D(...arguments)}catch(F){Yt("WebGLState:",F)}}function tn(){try{s.compressedTexSubImage2D(...arguments)}catch(F){Yt("WebGLState:",F)}}function Ut(){try{s.compressedTexSubImage3D(...arguments)}catch(F){Yt("WebGLState:",F)}}function Zt(){try{s.texStorage2D(...arguments)}catch(F){Yt("WebGLState:",F)}}function z(){try{s.texStorage3D(...arguments)}catch(F){Yt("WebGLState:",F)}}function C(){try{s.texImage2D(...arguments)}catch(F){Yt("WebGLState:",F)}}function Y(){try{s.texImage3D(...arguments)}catch(F){Yt("WebGLState:",F)}}function it(F){return f[F]!==void 0?f[F]:s.getParameter(F)}function nt(F,et){f[F]!==et&&(s.pixelStorei(F,et),f[F]=et)}function at(F){j.equals(F)===!1&&(s.scissor(F.x,F.y,F.z,F.w),j.copy(F))}function ut(F){xt.equals(F)===!1&&(s.viewport(F.x,F.y,F.z,F.w),xt.copy(F))}function Q(F,et){let Z=h.get(et);Z===void 0&&(Z=new WeakMap,h.set(et,Z));let ct=Z.get(F);ct===void 0&&(ct=s.getUniformBlockIndex(et,F.name),s.uniformBlockBinding(et,ct,ct),Z.set(F,ct))}function tt(F,et,Z){let rt=h.get(et).get(F);c[rt]!==Z&&(s.bindBufferBase(s.UNIFORM_BUFFER,rt,Z),c[rt]=Z)}function lt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),u={},f={},$=null,J={},l={},c={},d=new WeakMap,m=[],p=null,x=!1,g=null,_=null,v=null,y=null,b=null,S=null,M=null,w=new ft(0,0,0),A=0,E=!1,R=null,L=null,N=null,P=null,U=null,j.set(0,0,s.canvas.width,s.canvas.height),xt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:mt,disable:Kt,bindFramebuffer:Ue,drawBuffers:Ht,useProgram:ye,setBlending:mn,setMaterial:Qe,setFlipSided:zn,setCullFace:ke,setLineWidth:di,setPolygonOffset:an,setScissorTest:Vn,activeTexture:Xn,bindTexture:Yn,unbindTexture:H,compressedTexImage2D:qn,compressedTexImage3D:Fe,texImage2D:C,texImage3D:Y,pixelStorei:nt,getParameter:it,updateUBOMapping:Q,uniformBlockBinding:tt,texStorage2D:Zt,texStorage3D:z,texSubImage2D:Oe,texSubImage3D:gt,compressedTexSubImage2D:tn,compressedTexSubImage3D:Ut,scissor:at,viewport:ut,reset:lt}}function y_(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new Nt,u=new WeakMap,f=new Set,l,d=new WeakMap,m=new Set,p=new FinalizationRegistry(z=>m.delete(z)),x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(z,C){return x?new OffscreenCanvas(z,C):$r("canvas")}function _(z,C,Y){let it=1,nt=Zt(z);if((nt.width>Y||nt.height>Y)&&(it=Y/Math.max(nt.width,nt.height)),it<1)if(typeof HTMLImageElement<"u"&&z instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&z instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&z instanceof ImageBitmap||typeof VideoFrame<"u"&&z instanceof VideoFrame){let at=Math.floor(it*nt.width),ut=Math.floor(it*nt.height);l===void 0&&(l=g(at,ut));let Q=C?g(at,ut):l;return Q.width=at,Q.height=ut,Q.getContext("2d").drawImage(z,0,0,at,ut),kt("WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+at+"x"+ut+")."),Q}else return"data"in z&&kt("WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),z;return z}function v(z){return z.generateMipmaps}function y(z){s.generateMipmap(z)}function b(z){return z.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:z.isWebGL3DRenderTarget?s.TEXTURE_3D:z.isWebGLArrayRenderTarget||z.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function S(z,C,Y,it,nt,at=!1){if(z!==null){if(s[z]!==void 0)return s[z];kt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+z+"'")}let ut;it&&(ut=t.get("EXT_texture_norm16"),ut||kt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Q=C;if(C===s.RED&&(Y===s.FLOAT&&(Q=s.R32F),Y===s.HALF_FLOAT&&(Q=s.R16F),Y===s.UNSIGNED_BYTE&&(Q=s.R8),Y===s.UNSIGNED_SHORT&&ut&&(Q=ut.R16_EXT),Y===s.SHORT&&ut&&(Q=ut.R16_SNORM_EXT)),C===s.RED_INTEGER&&(Y===s.UNSIGNED_BYTE&&(Q=s.R8UI),Y===s.UNSIGNED_SHORT&&(Q=s.R16UI),Y===s.UNSIGNED_INT&&(Q=s.R32UI),Y===s.BYTE&&(Q=s.R8I),Y===s.SHORT&&(Q=s.R16I),Y===s.INT&&(Q=s.R32I)),C===s.RG&&(Y===s.FLOAT&&(Q=s.RG32F),Y===s.HALF_FLOAT&&(Q=s.RG16F),Y===s.UNSIGNED_BYTE&&(Q=s.RG8),Y===s.UNSIGNED_SHORT&&ut&&(Q=ut.RG16_EXT),Y===s.SHORT&&ut&&(Q=ut.RG16_SNORM_EXT)),C===s.RG_INTEGER&&(Y===s.UNSIGNED_BYTE&&(Q=s.RG8UI),Y===s.UNSIGNED_SHORT&&(Q=s.RG16UI),Y===s.UNSIGNED_INT&&(Q=s.RG32UI),Y===s.BYTE&&(Q=s.RG8I),Y===s.SHORT&&(Q=s.RG16I),Y===s.INT&&(Q=s.RG32I)),C===s.RGB_INTEGER&&(Y===s.UNSIGNED_BYTE&&(Q=s.RGB8UI),Y===s.UNSIGNED_SHORT&&(Q=s.RGB16UI),Y===s.UNSIGNED_INT&&(Q=s.RGB32UI),Y===s.BYTE&&(Q=s.RGB8I),Y===s.SHORT&&(Q=s.RGB16I),Y===s.INT&&(Q=s.RGB32I)),C===s.RGBA_INTEGER&&(Y===s.UNSIGNED_BYTE&&(Q=s.RGBA8UI),Y===s.UNSIGNED_SHORT&&(Q=s.RGBA16UI),Y===s.UNSIGNED_INT&&(Q=s.RGBA32UI),Y===s.BYTE&&(Q=s.RGBA8I),Y===s.SHORT&&(Q=s.RGBA16I),Y===s.INT&&(Q=s.RGBA32I)),C===s.RGB&&(Y===s.UNSIGNED_SHORT&&ut&&(Q=ut.RGB16_EXT),Y===s.SHORT&&ut&&(Q=ut.RGB16_SNORM_EXT),Y===s.UNSIGNED_INT_5_9_9_9_REV&&(Q=s.RGB9_E5),Y===s.UNSIGNED_INT_10F_11F_11F_REV&&(Q=s.R11F_G11F_B10F)),C===s.RGBA){let tt=at?Jr:ie.getTransfer(nt);Y===s.FLOAT&&(Q=s.RGBA32F),Y===s.HALF_FLOAT&&(Q=s.RGBA16F),Y===s.UNSIGNED_BYTE&&(Q=tt===me?s.SRGB8_ALPHA8:s.RGBA8),Y===s.UNSIGNED_SHORT&&ut&&(Q=ut.RGBA16_EXT),Y===s.SHORT&&ut&&(Q=ut.RGBA16_SNORM_EXT),Y===s.UNSIGNED_SHORT_4_4_4_4&&(Q=s.RGBA4),Y===s.UNSIGNED_SHORT_5_5_5_1&&(Q=s.RGB5_A1)}return(Q===s.R16F||Q===s.R32F||Q===s.RG16F||Q===s.RG32F||Q===s.RGBA16F||Q===s.RGBA32F)&&t.get("EXT_color_buffer_float"),Q}function M(z,C){let Y;return z?C===null||C===oi||C===Fs?Y=s.DEPTH24_STENCIL8:C===$n?Y=s.DEPTH32F_STENCIL8:C===vr&&(Y=s.DEPTH24_STENCIL8,kt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):C===null||C===oi||C===Fs?Y=s.DEPTH_COMPONENT24:C===$n?Y=s.DEPTH_COMPONENT32F:C===vr&&(Y=s.DEPTH_COMPONENT16),Y}function w(z,C){return v(z)===!0||z.isFramebufferTexture&&z.minFilter!==fn&&z.minFilter!==Xe?Math.log2(Math.max(C.width,C.height))+1:z.mipmaps.length>0?z.mipmaps.length:z.isCompressedTexture&&Array.isArray(z.image)?C.mipmaps.length:1}function A(z){let C=new WeakRef(z);n.get(z).__ref=C,m.add(C),p.register(z,C,C)}function E(z){let C=n.get(z).__ref;C!==void 0&&(m.delete(C),p.unregister(C))}function R(z){N(z.target)}function L(z){P(z.target)}function N(z){z.removeEventListener("dispose",R),E(z),G(z),z.isVideoTexture&&u.delete(z),z.isHTMLTexture&&f.delete(z)}function P(z){z.removeEventListener("dispose",L),E(z),W(z)}function U(){for(let z of m){let C=z.deref();C!==void 0&&(C.isRenderTarget===!0?P(C):N(C))}m.clear(),f.clear()}function G(z){let C=n.get(z);if(C.__webglInit===void 0)return;let Y=z.source,it=d.get(Y);if(it){let nt=it[C.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&O(z),Object.keys(it).length===0&&d.delete(Y)}n.remove(z)}function O(z){let C=n.get(z);s.deleteTexture(C.__webglTexture);let Y=z.source,it=d.get(Y);delete it[C.__cacheKey],a.memory.textures--}function W(z){let C=n.get(z);C.__depthDisposeCallback&&C.__depthDisposeCallback();let Y=z.depthTexture;if(Y&&Y.renderTarget===z&&N(Y),z.isWebGLCubeRenderTarget)for(let nt=0;nt<6;nt++){if(Array.isArray(C.__webglFramebuffer[nt]))for(let at=0;at<C.__webglFramebuffer[nt].length;at++)s.deleteFramebuffer(C.__webglFramebuffer[nt][at]);else s.deleteFramebuffer(C.__webglFramebuffer[nt]);C.__webglDepthbuffer&&s.deleteRenderbuffer(C.__webglDepthbuffer[nt])}else{if(Array.isArray(C.__webglFramebuffer))for(let nt=0;nt<C.__webglFramebuffer.length;nt++)s.deleteFramebuffer(C.__webglFramebuffer[nt]);else s.deleteFramebuffer(C.__webglFramebuffer);if(C.__webglDepthbuffer&&s.deleteRenderbuffer(C.__webglDepthbuffer),C.__webglMultisampledFramebuffer&&s.deleteFramebuffer(C.__webglMultisampledFramebuffer),C.__webglColorRenderbuffer)for(let nt=0;nt<C.__webglColorRenderbuffer.length;nt++)C.__webglColorRenderbuffer[nt]&&s.deleteRenderbuffer(C.__webglColorRenderbuffer[nt]);C.__webglDepthRenderbuffer&&s.deleteRenderbuffer(C.__webglDepthRenderbuffer)}let it=z.textures;for(let nt=0,at=it.length;nt<at;nt++){let ut=n.get(it[nt]);ut.__webglTexture&&(s.deleteTexture(ut.__webglTexture),a.memory.textures--),n.remove(it[nt])}n.remove(z)}let V=0;function $(){V=0}function J(){return V}function pt(z){V=z}function Ft(){let z=V;return z>=i.maxTextures&&kt("WebGLTextures: Trying to use "+(z+1)+" texture units while this GPU supports only "+i.maxTextures),V+=1,z}function j(z){let C=[];return C.push(z.wrapS),C.push(z.wrapT),C.push(z.wrapR||0),C.push(z.magFilter),C.push(z.minFilter),C.push(z.anisotropy),C.push(z.internalFormat),C.push(z.format),C.push(z.type),C.push(z.generateMipmaps),C.push(z.mipmapsAutoUpdate),C.push(z.premultiplyAlpha),C.push(z.flipY),C.push(z.unpackAlignment),C.push(z.colorSpace),C.join()}function xt(z,C){let Y=n.get(z);if(z.isVideoTexture&&tn(z),z.isRenderTargetTexture===!1&&z.isExternalTexture!==!0&&z.version>0&&Y.__version!==z.version){let it=z.image;if(it===null)kt("WebGLRenderer: Texture marked for update but no image data found.");else if(it.complete===!1)kt("WebGLRenderer: Texture marked for update but image is incomplete");else{Qe(Y,z,C);return}}else z.isExternalTexture&&(Y.__webglTexture=z.sourceTexture?z.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,Y.__webglTexture,s.TEXTURE0+C)}function bt(z,C){let Y=n.get(z);if(z.isRenderTargetTexture===!1&&z.version>0&&Y.__version!==z.version){Qe(Y,z,C);return}else z.isExternalTexture&&(Y.__webglTexture=z.sourceTexture?z.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,Y.__webglTexture,s.TEXTURE0+C)}function Dt(z,C){let Y=n.get(z);if(z.isRenderTargetTexture===!1&&z.version>0&&Y.__version!==z.version){Qe(Y,z,C);return}e.bindTexture(s.TEXTURE_3D,Y.__webglTexture,s.TEXTURE0+C)}function mt(z,C){let Y=n.get(z);if(z.version>0&&Y.__version!==z.version){zn(Y,z,C);return}e.bindTexture(s.TEXTURE_CUBE_MAP,Y.__webglTexture,s.TEXTURE0+C)}let Kt={[Is]:s.REPEAT,[mi]:s.CLAMP_TO_EDGE,[Vo]:s.MIRRORED_REPEAT},Ue={[fn]:s.NEAREST,[Su]:s.NEAREST_MIPMAP_NEAREST,[wa]:s.NEAREST_MIPMAP_LINEAR,[Xe]:s.LINEAR,[bl]:s.LINEAR_MIPMAP_NEAREST,[Sn]:s.LINEAR_MIPMAP_LINEAR},Ht={[Au]:s.NEVER,[s0]:s.ALWAYS,[Ru]:s.LESS,[n0]:s.LEQUAL,[Cu]:s.EQUAL,[i0]:s.GEQUAL,[Iu]:s.GREATER,[Pu]:s.NOTEQUAL};function ye(z,C){if(C.type===$n&&t.has("OES_texture_float_linear")===!1&&(C.magFilter===Xe||C.magFilter===bl||C.magFilter===wa||C.magFilter===Sn||C.minFilter===Xe||C.minFilter===bl||C.minFilter===wa||C.minFilter===Sn)&&kt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(z,s.TEXTURE_WRAP_S,Kt[C.wrapS]),s.texParameteri(z,s.TEXTURE_WRAP_T,Kt[C.wrapT]),(z===s.TEXTURE_3D||z===s.TEXTURE_2D_ARRAY)&&s.texParameteri(z,s.TEXTURE_WRAP_R,Kt[C.wrapR]),s.texParameteri(z,s.TEXTURE_MAG_FILTER,Ue[C.magFilter]),s.texParameteri(z,s.TEXTURE_MIN_FILTER,Ue[C.minFilter]),C.compareFunction&&(s.texParameteri(z,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(z,s.TEXTURE_COMPARE_FUNC,Ht[C.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(C.magFilter===fn||C.minFilter!==wa&&C.minFilter!==Sn||C.type===$n&&t.has("OES_texture_float_linear")===!1)return;if(C.anisotropy>1||n.get(C).__currentAnisotropy){let Y=t.get("EXT_texture_filter_anisotropic");s.texParameterf(z,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(C.anisotropy,i.getMaxAnisotropy())),n.get(C).__currentAnisotropy=C.anisotropy}}}function Ee(z,C){let Y=!1;z.__webglInit===void 0&&(z.__webglInit=!0,C.addEventListener("dispose",R),A(C));let it=C.source,nt=d.get(it);nt===void 0&&(nt={},d.set(it,nt));let at=j(C);if(at!==z.__cacheKey){nt[at]===void 0&&(nt[at]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,Y=!0),nt[at].usedTimes++;let ut=nt[z.__cacheKey];ut!==void 0&&(nt[z.__cacheKey].usedTimes--,ut.usedTimes===0&&O(C)),z.__cacheKey=at,z.__webglTexture=nt[at].texture}return Y}function re(z,C,Y){return Math.floor(Math.floor(z/Y)/C)}function mn(z,C,Y,it){let at=z.updateRanges;if(at.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,C.width,C.height,Y,it,C.data);else{at.sort((F,et)=>F.start-et.start);let ut=0;for(let F=1;F<at.length;F++){let et=at[ut],Z=at[F],ct=et.start+et.count,rt=re(Z.start,C.width,4),ot=re(et.start,C.width,4);Z.start<=ct+1&&rt===ot&&re(Z.start+Z.count-1,C.width,4)===rt?et.count=Math.max(et.count,Z.start+Z.count-et.start):(++ut,at[ut]=Z)}at.length=ut+1;let Q=e.getParameter(s.UNPACK_ROW_LENGTH),tt=e.getParameter(s.UNPACK_SKIP_PIXELS),lt=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,C.width);for(let F=0,et=at.length;F<et;F++){let Z=at[F],ct=Math.floor(Z.start/4),rt=Math.ceil(Z.count/4),ot=ct%C.width,Pt=Math.floor(ct/C.width),te=rt,st=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,ot),e.pixelStorei(s.UNPACK_SKIP_ROWS,Pt),e.texSubImage2D(s.TEXTURE_2D,0,ot,Pt,te,st,Y,it,C.data)}z.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,Q),e.pixelStorei(s.UNPACK_SKIP_PIXELS,tt),e.pixelStorei(s.UNPACK_SKIP_ROWS,lt)}}function Qe(z,C,Y){let it=s.TEXTURE_2D;(C.isDataArrayTexture||C.isCompressedArrayTexture)&&(it=s.TEXTURE_2D_ARRAY),C.isData3DTexture&&(it=s.TEXTURE_3D);let nt=Ee(z,C),at=C.source;e.bindTexture(it,z.__webglTexture,s.TEXTURE0+Y);let ut=n.get(at);if(at.version!==ut.__version||nt===!0){if(e.activeTexture(s.TEXTURE0+Y),(typeof ImageBitmap<"u"&&C.image instanceof ImageBitmap)===!1){let st=ie.getPrimaries(ie.workingColorSpace),Ot=C.colorSpace===qi?null:ie.getPrimaries(C.colorSpace),jt=C.colorSpace===qi||st===Ot?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,C.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,jt)}e.pixelStorei(s.UNPACK_ALIGNMENT,C.unpackAlignment);let tt=_(C.image,!1,i.maxTextureSize);tt=Ut(C,tt);let lt=r.convert(C.format,C.colorSpace),F=r.convert(C.type),et=S(C.internalFormat,lt,F,C.normalized,C.colorSpace,C.isVideoTexture);ye(it,C);let Z,ct=C.mipmaps,rt=C.isVideoTexture!==!0,ot=ut.__version===void 0||nt===!0,Pt=at.dataReady,te=w(C,tt);if(C.isDepthTexture)et=M(C.format===Yi,C.type),ot&&(rt?e.texStorage2D(s.TEXTURE_2D,1,et,tt.width,tt.height):e.texImage2D(s.TEXTURE_2D,0,et,tt.width,tt.height,0,lt,F,null));else if(C.isDataTexture)if(ct.length>0){rt&&ot&&e.texStorage2D(s.TEXTURE_2D,te,et,ct[0].width,ct[0].height);for(let st=0,Ot=ct.length;st<Ot;st++)Z=ct[st],rt?Pt&&e.texSubImage2D(s.TEXTURE_2D,st,0,0,Z.width,Z.height,lt,F,Z.data):e.texImage2D(s.TEXTURE_2D,st,et,Z.width,Z.height,0,lt,F,Z.data);C.generateMipmaps=!1}else rt?(ot&&e.texStorage2D(s.TEXTURE_2D,te,et,tt.width,tt.height),Pt&&mn(C,tt,lt,F)):e.texImage2D(s.TEXTURE_2D,0,et,tt.width,tt.height,0,lt,F,tt.data);else if(C.isCompressedTexture)if(C.isCompressedArrayTexture){rt&&ot&&e.texStorage3D(s.TEXTURE_2D_ARRAY,te,et,ct[0].width,ct[0].height,tt.depth);for(let st=0,Ot=ct.length;st<Ot;st++)if(Z=ct[st],C.format!==li)if(lt!==null)if(rt){if(Pt)if(C.layerUpdates.size>0){let jt=f0(Z.width,Z.height,C.format,C.type);for(let _t of C.layerUpdates){let Me=Z.data.subarray(_t*jt/Z.data.BYTES_PER_ELEMENT,(_t+1)*jt/Z.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,st,0,0,_t,Z.width,Z.height,1,lt,Me)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,st,0,0,0,Z.width,Z.height,tt.depth,lt,Z.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,st,et,Z.width,Z.height,tt.depth,0,Z.data,0,0);else kt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else rt?Pt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,st,0,0,0,Z.width,Z.height,tt.depth,lt,F,Z.data):e.texImage3D(s.TEXTURE_2D_ARRAY,st,et,Z.width,Z.height,tt.depth,0,lt,F,Z.data);C.layerUpdates.size>0&&C.clearLayerUpdates()}else{rt&&ot&&e.texStorage2D(s.TEXTURE_2D,te,et,ct[0].width,ct[0].height);for(let st=0,Ot=ct.length;st<Ot;st++)Z=ct[st],C.format!==li?lt!==null?rt?Pt&&e.compressedTexSubImage2D(s.TEXTURE_2D,st,0,0,Z.width,Z.height,lt,Z.data):e.compressedTexImage2D(s.TEXTURE_2D,st,et,Z.width,Z.height,0,Z.data):kt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):rt?Pt&&e.texSubImage2D(s.TEXTURE_2D,st,0,0,Z.width,Z.height,lt,F,Z.data):e.texImage2D(s.TEXTURE_2D,st,et,Z.width,Z.height,0,lt,F,Z.data)}else if(C.isDataArrayTexture)if(rt){if(ot&&e.texStorage3D(s.TEXTURE_2D_ARRAY,te,et,tt.width,tt.height,tt.depth),Pt)if(C.layerUpdates.size>0){let st=f0(tt.width,tt.height,C.format,C.type);for(let Ot of C.layerUpdates){let jt=tt.data.subarray(Ot*st/tt.data.BYTES_PER_ELEMENT,(Ot+1)*st/tt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Ot,tt.width,tt.height,1,lt,F,jt)}C.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,tt.width,tt.height,tt.depth,lt,F,tt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,et,tt.width,tt.height,tt.depth,0,lt,F,tt.data);else if(C.isData3DTexture)rt?(ot&&e.texStorage3D(s.TEXTURE_3D,te,et,tt.width,tt.height,tt.depth),Pt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,tt.width,tt.height,tt.depth,lt,F,tt.data)):e.texImage3D(s.TEXTURE_3D,0,et,tt.width,tt.height,tt.depth,0,lt,F,tt.data);else if(C.isFramebufferTexture){if(ot)if(rt)e.texStorage2D(s.TEXTURE_2D,te,et,tt.width,tt.height);else{let st=tt.width,Ot=tt.height;for(let jt=0;jt<te;jt++)e.texImage2D(s.TEXTURE_2D,jt,et,st,Ot,0,lt,F,null),st>>=1,Ot>>=1}}else if(C.isHTMLTexture){if("texElementImage2D"in s){let st=s.canvas;if(st.hasAttribute("layoutsubtree")||st.setAttribute("layoutsubtree","true"),tt.parentNode!==st){st.appendChild(tt),f.add(C),st.onpaint=Ot=>{let jt=Ot.changedElements;for(let _t of f)jt.includes(_t.image)&&(_t.needsUpdate=!0)},st.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,tt);else{let jt=s.RGBA,_t=s.RGBA,Me=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,jt,_t,Me,tt)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ct.length>0){if(rt&&ot){let st=Zt(ct[0]);e.texStorage2D(s.TEXTURE_2D,te,et,st.width,st.height)}for(let st=0,Ot=ct.length;st<Ot;st++)Z=ct[st],rt?Pt&&e.texSubImage2D(s.TEXTURE_2D,st,0,0,lt,F,Z):e.texImage2D(s.TEXTURE_2D,st,et,lt,F,Z);C.generateMipmaps=!1}else if(rt){if(ot){let st=Zt(tt);e.texStorage2D(s.TEXTURE_2D,te,et,st.width,st.height)}Pt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,lt,F,tt)}else e.texImage2D(s.TEXTURE_2D,0,et,lt,F,tt);v(C)&&C.mipmapsAutoUpdate===!0&&y(it),ut.__version=at.version,C.onUpdate&&C.onUpdate(C)}z.__version=C.version}function zn(z,C,Y){if(C.image.length!==6)return;let it=Ee(z,C),nt=C.source;e.bindTexture(s.TEXTURE_CUBE_MAP,z.__webglTexture,s.TEXTURE0+Y);let at=n.get(nt);if(nt.version!==at.__version||it===!0){e.activeTexture(s.TEXTURE0+Y);let ut=ie.getPrimaries(ie.workingColorSpace),Q=C.colorSpace===qi?null:ie.getPrimaries(C.colorSpace),tt=C.colorSpace===qi||ut===Q?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,C.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,C.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt);let lt=C.isCompressedTexture||C.image[0].isCompressedTexture,F=C.image[0]&&C.image[0].isDataTexture,et=[];for(let _t=0;_t<6;_t++)!lt&&!F?et[_t]=_(C.image[_t],!0,i.maxCubemapSize):et[_t]=F?C.image[_t].image:C.image[_t],et[_t]=Ut(C,et[_t]);let Z=et[0],ct=r.convert(C.format,C.colorSpace),rt=r.convert(C.type),ot=S(C.internalFormat,ct,rt,C.normalized,C.colorSpace),Pt=C.isVideoTexture!==!0,te=at.__version===void 0||it===!0,st=nt.dataReady,Ot=w(C,Z);ye(s.TEXTURE_CUBE_MAP,C);let jt;if(C.isDepthTexture){if(ot=M(C.format===Yi,C.type),te)if(Pt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,ot,Z.width,Z.height);else for(let _t=0;_t<6;_t++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,ot,Z.width,Z.height,0,ct,rt,null)}else if(lt){Pt&&te&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Ot,ot,Z.width,Z.height);for(let _t=0;_t<6;_t++){jt=et[_t].mipmaps;for(let Me=0;Me<jt.length;Me++){let on=jt[Me];C.format!==li?ct!==null?Pt?st&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Me,0,0,on.width,on.height,ct,on.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Me,ot,on.width,on.height,0,on.data):kt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Pt?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Me,0,0,on.width,on.height,ct,rt,on.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Me,ot,on.width,on.height,0,ct,rt,on.data)}}}else{if(jt=C.mipmaps,Pt&&te){jt.length>0&&Ot++;let _t=Zt(et[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Ot,ot,_t.width,_t.height)}for(let _t=0;_t<6;_t++)if(F){Pt?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,0,0,et[_t].width,et[_t].height,ct,rt,et[_t].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,ot,et[_t].width,et[_t].height,0,ct,rt,et[_t].data);for(let Me=0;Me<jt.length;Me++){let ts=jt[Me].image[_t].image;Pt?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Me+1,0,0,ts.width,ts.height,ct,rt,ts.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Me+1,ot,ts.width,ts.height,0,ct,rt,ts.data)}}else{Pt?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,0,0,ct,rt,et[_t]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,ot,ct,rt,et[_t]);for(let Me=0;Me<jt.length;Me++){let on=jt[Me];Pt?st&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Me+1,0,0,ct,rt,on.image[_t]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Me+1,ot,ct,rt,on.image[_t])}}}v(C)&&C.mipmapsAutoUpdate===!0&&y(s.TEXTURE_CUBE_MAP),at.__version=nt.version,C.onUpdate&&C.onUpdate(C)}z.__version=C.version}function ke(z,C,Y,it,nt,at){let ut=r.convert(Y.format,Y.colorSpace),Q=r.convert(Y.type),tt=S(Y.internalFormat,ut,Q,Y.normalized,Y.colorSpace),lt=n.get(C),F=n.get(Y);if(F.__renderTarget=C,!lt.__hasExternalTextures){let et=Math.max(1,C.width>>at),Z=Math.max(1,C.height>>at);nt===s.TEXTURE_3D||nt===s.TEXTURE_2D_ARRAY?e.texImage3D(nt,at,tt,et,Z,C.depth,0,ut,Q,null):e.texImage2D(nt,at,tt,et,Z,0,ut,Q,null)}e.bindFramebuffer(s.FRAMEBUFFER,z),gt(C)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,it,nt,F.__webglTexture,0,Oe(C)):(nt===s.TEXTURE_2D||nt>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,it,nt,F.__webglTexture,at),e.bindFramebuffer(s.FRAMEBUFFER,null)}function di(z,C,Y){if(s.bindRenderbuffer(s.RENDERBUFFER,z),C.depthBuffer){let it=C.depthTexture,nt=it&&it.isDepthTexture?it.type:null,at=M(C.stencilBuffer,nt),ut=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;gt(C)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Oe(C),at,C.width,C.height):Y?s.renderbufferStorageMultisample(s.RENDERBUFFER,Oe(C),at,C.width,C.height):s.renderbufferStorage(s.RENDERBUFFER,at,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ut,s.RENDERBUFFER,z)}else{let it=C.textures;for(let nt=0;nt<it.length;nt++){let at=it[nt],ut=r.convert(at.format,at.colorSpace),Q=r.convert(at.type),tt=S(at.internalFormat,ut,Q,at.normalized,at.colorSpace);gt(C)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Oe(C),tt,C.width,C.height):Y?s.renderbufferStorageMultisample(s.RENDERBUFFER,Oe(C),tt,C.width,C.height):s.renderbufferStorage(s.RENDERBUFFER,tt,C.width,C.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function an(z,C,Y){let it=C.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,z),!(C.depthTexture&&C.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let nt=n.get(C.depthTexture);nt.__renderTarget=C;let at=it?C.depthTexture.image[0]:C.depthTexture.image;(!nt.__webglTexture||at.width!==C.width||at.height!==C.height)&&(at.width=C.width,at.height=C.height,C.depthTexture.needsUpdate=!0),it?mt(C.depthTexture,0):xt(C.depthTexture,0);let ut=nt.__webglTexture,Q=Oe(C),tt=it?s.TEXTURE_CUBE_MAP_POSITIVE_X+Y:s.TEXTURE_2D,lt=C.depthTexture.format===Yi?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(C.depthTexture.format===Oi)gt(C)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,lt,tt,ut,0,Q):s.framebufferTexture2D(s.FRAMEBUFFER,lt,tt,ut,0);else if(C.depthTexture.format===Yi)gt(C)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,lt,tt,ut,0,Q):s.framebufferTexture2D(s.FRAMEBUFFER,lt,tt,ut,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Vn(z){let C=n.get(z),Y=z.isWebGLCubeRenderTarget===!0;if(C.__boundDepthTexture!==z.depthTexture){let it=z.depthTexture;if(C.__depthDisposeCallback&&C.__depthDisposeCallback(),it){let nt=()=>{delete C.__boundDepthTexture,delete C.__depthDisposeCallback,it.removeEventListener("dispose",nt)};it.addEventListener("dispose",nt),C.__depthDisposeCallback=nt}C.__boundDepthTexture=it}if(z.depthTexture&&!C.__autoAllocateDepthBuffer)if(Y)for(let it=0;it<6;it++)an(C.__webglFramebuffer[it],z,it);else z.texture.mipmaps.length>0?an(C.__webglFramebuffer[0],z,0):an(C.__webglFramebuffer,z,0);else if(Y){C.__webglDepthbuffer=[];for(let it=0;it<6;it++)if(e.bindFramebuffer(s.FRAMEBUFFER,C.__webglFramebuffer[it]),C.__webglDepthbuffer[it]===void 0)C.__webglDepthbuffer[it]=s.createRenderbuffer(),di(C.__webglDepthbuffer[it],z,!1);else{let nt=z.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,at=C.__webglDepthbuffer[it];s.bindRenderbuffer(s.RENDERBUFFER,at),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,at)}}else if(z.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,C.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,C.__webglFramebuffer),C.__webglDepthbuffer===void 0)C.__webglDepthbuffer=s.createRenderbuffer(),di(C.__webglDepthbuffer,z,!1);else{let nt=z.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,at=C.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,at),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,at)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Xn(z,C,Y){let it=n.get(z);C!==void 0&&ke(it.__webglFramebuffer,z,z.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),Y!==void 0&&Vn(z)}function Yn(z){let C=z.texture,Y=n.get(z),it=n.get(C);z.addEventListener("dispose",L),A(z);let nt=z.textures,at=z.isWebGLCubeRenderTarget===!0,ut=nt.length>1;if(ut||(it.__webglTexture===void 0&&(it.__webglTexture=s.createTexture()),it.__version=C.version,a.memory.textures++),at){Y.__webglFramebuffer=[];for(let Q=0;Q<6;Q++)if(C.mipmaps.length>0){Y.__webglFramebuffer[Q]=[];for(let tt=0;tt<C.mipmaps.length;tt++)Y.__webglFramebuffer[Q][tt]=s.createFramebuffer()}else Y.__webglFramebuffer[Q]=s.createFramebuffer()}else{if(C.mipmaps.length>0){Y.__webglFramebuffer=[];for(let Q=0;Q<C.mipmaps.length;Q++)Y.__webglFramebuffer[Q]=s.createFramebuffer()}else Y.__webglFramebuffer=s.createFramebuffer();if(ut)for(let Q=0,tt=nt.length;Q<tt;Q++){let lt=n.get(nt[Q]);lt.__webglTexture===void 0&&(lt.__webglTexture=s.createTexture(),a.memory.textures++)}if(z.samples>0&&gt(z)===!1){Y.__webglMultisampledFramebuffer=s.createFramebuffer(),Y.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,Y.__webglMultisampledFramebuffer);for(let Q=0;Q<nt.length;Q++){let tt=nt[Q];Y.__webglColorRenderbuffer[Q]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,Y.__webglColorRenderbuffer[Q]);let lt=r.convert(tt.format,tt.colorSpace),F=r.convert(tt.type),et=S(tt.internalFormat,lt,F,tt.normalized,tt.colorSpace,z.isXRRenderTarget===!0),Z=Oe(z);s.renderbufferStorageMultisample(s.RENDERBUFFER,Z,et,z.width,z.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Q,s.RENDERBUFFER,Y.__webglColorRenderbuffer[Q])}s.bindRenderbuffer(s.RENDERBUFFER,null),z.depthBuffer&&(Y.__webglDepthRenderbuffer=s.createRenderbuffer(),di(Y.__webglDepthRenderbuffer,z,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(at){e.bindTexture(s.TEXTURE_CUBE_MAP,it.__webglTexture),ye(s.TEXTURE_CUBE_MAP,C);for(let Q=0;Q<6;Q++)if(C.mipmaps.length>0)for(let tt=0;tt<C.mipmaps.length;tt++)ke(Y.__webglFramebuffer[Q][tt],z,C,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,tt);else ke(Y.__webglFramebuffer[Q],z,C,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0);v(C)?y(s.TEXTURE_CUBE_MAP):C.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,C.mipmaps.length-1),e.unbindTexture()}else if(ut){for(let Q=0,tt=nt.length;Q<tt;Q++){let lt=nt[Q],F=n.get(lt),et=s.TEXTURE_2D;(z.isWebGL3DRenderTarget||z.isWebGLArrayRenderTarget)&&(et=z.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(et,F.__webglTexture),ye(et,lt),ke(Y.__webglFramebuffer,z,lt,s.COLOR_ATTACHMENT0+Q,et,0),v(lt)&&y(et)}e.unbindTexture()}else{let Q=s.TEXTURE_2D;if((z.isWebGL3DRenderTarget||z.isWebGLArrayRenderTarget)&&(Q=z.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(Q,it.__webglTexture),ye(Q,C),C.mipmaps.length>0)for(let tt=0;tt<C.mipmaps.length;tt++)ke(Y.__webglFramebuffer[tt],z,C,s.COLOR_ATTACHMENT0,Q,tt);else ke(Y.__webglFramebuffer,z,C,s.COLOR_ATTACHMENT0,Q,0);v(C)?y(Q):C.mipmaps.length>0&&s.texParameteri(Q,s.TEXTURE_MAX_LEVEL,C.mipmaps.length-1),e.unbindTexture()}z.depthBuffer&&Vn(z)}function H(z){let C=z.textures;for(let Y=0,it=C.length;Y<it;Y++){let nt=C[Y];if(v(nt)&&nt.mipmapsAutoUpdate===!0){let at=b(z),ut=n.get(nt).__webglTexture;e.bindTexture(at,ut),y(at),e.unbindTexture()}}}let qn=[];function Fe(z){if(z.samples>0){if(gt(z)===!1){let C=z.textures,Y=z.width,it=z.height,nt=s.COLOR_BUFFER_BIT,at=z.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=n.get(z),Q=C.length>1;if(Q)for(let lt=0;lt<C.length;lt++)e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer),z.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let lt=0;lt<C.length;lt++){if(z.resolveDepthBuffer&&(z.depthBuffer&&(nt|=s.DEPTH_BUFFER_BIT),z.stencilBuffer&&z.resolveStencilBuffer&&(nt|=s.STENCIL_BUFFER_BIT)),Q){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ut.__webglColorRenderbuffer[lt]);let F=n.get(C[lt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,F,0)}s.blitFramebuffer(0,0,Y,it,0,0,Y,it,nt,s.NEAREST),c===!0&&(qn.length=0,qn.push(s.COLOR_ATTACHMENT0+lt),z.depthBuffer&&z.storeMultisampledDepthBuffer===!1&&qn.push(at),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,qn))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),Q)for(let lt=0;lt<C.length;lt++){e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.RENDERBUFFER,ut.__webglColorRenderbuffer[lt]);let F=n.get(C[lt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.TEXTURE_2D,F,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(z.depthBuffer&&z.storeMultisampledDepthBuffer===!1&&c){let C=z.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[C])}}}function Oe(z){return Math.min(i.maxSamples,z.samples)}function gt(z){let C=n.get(z);return z.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&C.__useRenderToTexture!==!1}function tn(z){let C=a.render.frame;u.get(z)!==C&&(u.set(z,C),z.update())}function Ut(z,C){let Y=z.colorSpace,it=z.format,nt=z.type;return z.isCompressedTexture===!0||z.isVideoTexture===!0||Y!==Zr&&Y!==qi&&(ie.getTransfer(Y)===me?(it!==li||nt!==wn)&&kt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Yt("WebGLTextures: Unsupported texture color space:",Y)),C}function Zt(z){return typeof HTMLImageElement<"u"&&z instanceof HTMLImageElement?(h.width=z.naturalWidth||z.width,h.height=z.naturalHeight||z.height):typeof VideoFrame<"u"&&z instanceof VideoFrame?(h.width=z.displayWidth,h.height=z.displayHeight):(h.width=z.width,h.height=z.height),h}this.allocateTextureUnit=Ft,this.resetTextureUnits=$,this.getTextureUnits=J,this.setTextureUnits=pt,this.setTexture2D=xt,this.setTexture2DArray=bt,this.setTexture3D=Dt,this.setTextureCube=mt,this.rebindTextures=Xn,this.setupRenderTarget=Yn,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=Fe,this.setupDepthRenderbuffer=Vn,this.setupFrameBufferTexture=ke,this.useMultisampledRTT=gt,this.dispose=U}function M_(s,t){function e(n,i=qi){let r,a=ie.getTransfer(i);if(n===wn)return s.UNSIGNED_BYTE;if(n===wl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Tl)return s.UNSIGNED_SHORT_5_5_5_1;if(n===jh)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Qh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Jh)return s.BYTE;if(n===$h)return s.SHORT;if(n===vr)return s.UNSIGNED_SHORT;if(n===Sl)return s.INT;if(n===oi)return s.UNSIGNED_INT;if(n===$n)return s.FLOAT;if(n===$e)return s.HALF_FLOAT;if(n===t0)return s.ALPHA;if(n===e0)return s.RGB;if(n===li)return s.RGBA;if(n===Oi)return s.DEPTH_COMPONENT;if(n===Yi)return s.DEPTH_STENCIL;if(n===yr)return s.RED;if(n===El)return s.RED_INTEGER;if(n===ms)return s.RG;if(n===Al)return s.RG_INTEGER;if(n===Rl)return s.RGBA_INTEGER;if(n===Ta||n===Ea||n===Aa||n===Ra)if(a===me)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ta)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ea)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Aa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ra)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ta)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ea)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Aa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ra)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Cl||n===Il||n===Pl||n===Ll)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Cl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Il)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Pl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ll)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===zl||n===Nl||n===Dl||n===Fl||n===Ol||n===Ca||n===Ul)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===zl||n===Nl)return a===me?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Dl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Fl)return r.COMPRESSED_R11_EAC;if(n===Ol)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Ca)return r.COMPRESSED_RG11_EAC;if(n===Ul)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===kl||n===Bl||n===Hl||n===Gl||n===Wl||n===Vl||n===Xl||n===Yl||n===ql||n===Kl||n===Zl||n===Jl||n===$l||n===jl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===kl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Bl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Hl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Gl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Wl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Vl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Xl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Yl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ql)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Kl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Zl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Jl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===$l)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===jl)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ql||n===tc||n===ec)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Ql)return a===me?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===tc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ec)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===nc||n===ic||n===Ia||n===sc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===nc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ic)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ia)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===sc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Fs?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var b_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,S_=`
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

}`,T0=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new aa(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new _e({vertexShader:b_,fragmentShader:S_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Se(new Gi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},E0=class extends gi{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",c=1,h=null,u=null,f=null,l=null,d=null,m=null,p=typeof XRWebGLBinding<"u",x=new T0,g={},_=e.getContextAttributes(),v=null,y=null,b=[],S=[],M=new Nt,w=null,A=null,E=new hn;E.viewport=new be;let R=new hn;R.viewport=new be;let L=[E,R],N=new pl,P=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let xt=b[j];return xt===void 0&&(xt=new cr,b[j]=xt),xt.getTargetRaySpace()},this.getControllerGrip=function(j){let xt=b[j];return xt===void 0&&(xt=new cr,b[j]=xt),xt.getGripSpace()},this.getHand=function(j){let xt=b[j];return xt===void 0&&(xt=new cr,b[j]=xt),xt.getHandSpace()};function G(j){let xt=S.indexOf(j.inputSource);if(xt===-1)return;let bt=b[xt];bt!==void 0&&(bt.update(j.inputSource,j.frame,h||a),bt.dispatchEvent({type:j.type,data:j.inputSource}))}function O(){i.removeEventListener("select",G),i.removeEventListener("selectstart",G),i.removeEventListener("selectend",G),i.removeEventListener("squeeze",G),i.removeEventListener("squeezestart",G),i.removeEventListener("squeezeend",G),i.removeEventListener("end",O),i.removeEventListener("inputsourceschange",W);for(let j=0;j<b.length;j++){let xt=S[j];xt!==null&&(S[j]=null,b[j].disconnect(xt))}P=null,U=null,x.reset();for(let j in g)delete g[j];if(t.setRenderTarget(v),d=null,l=null,f=null,i=null,y=null,Ft.stop(),n.isPresenting=!1,t.setPixelRatio(w),t.setSize(M.width,M.height,!1),A!==null){let j=A.camera;j.fov=A.fov,j.zoom=A.zoom,j.updateProjectionMatrix(),A=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,n.isPresenting===!0&&kt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){o=j,n.isPresenting===!0&&kt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||a},this.setReferenceSpace=function(j){h=j},this.getBaseLayer=function(){return l!==null?l:d},this.getBinding=function(){return f===null&&p&&(f=new XRWebGLBinding(i,e)),f},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(j){if(i=j,i!==null){if(v=t.getRenderTarget(),i.addEventListener("select",G),i.addEventListener("selectstart",G),i.addEventListener("selectend",G),i.addEventListener("squeeze",G),i.addEventListener("squeezestart",G),i.addEventListener("squeezeend",G),i.addEventListener("end",O),i.addEventListener("inputsourceschange",W),_.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(M),p&&"createProjectionLayer"in XRWebGLBinding.prototype){let bt=null,Dt=null,mt=null;_.depth&&(mt=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,bt=_.stencil?Yi:Oi,Dt=_.stencil?Fs:oi);let Kt={colorFormat:e.RGBA8,depthFormat:mt,scaleFactor:r};f=this.getBinding(),l=f.createProjectionLayer(Kt),i.updateRenderState({layers:[l]}),t.setPixelRatio(1),t.setSize(l.textureWidth,l.textureHeight,!1),y=new Ve(l.textureWidth,l.textureHeight,{format:li,type:wn,depthTexture:new Hi(l.textureWidth,l.textureHeight,Dt,void 0,void 0,void 0,void 0,void 0,void 0,bt),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:l.ignoreDepthValues===!1,resolveStencilBuffer:l.ignoreDepthValues===!1,storeMultisampledDepthBuffer:l.ignoreDepthValues===!1,storeMultisampledStencilBuffer:l.ignoreDepthValues===!1})}else{let bt={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,e,bt),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new Ve(d.framebufferWidth,d.framebufferHeight,{format:li,type:wn,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),h=null,a=await i.requestReferenceSpace(o),Ft.setContext(i),Ft.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function W(j){for(let xt=0;xt<j.removed.length;xt++){let bt=j.removed[xt],Dt=S.indexOf(bt);Dt>=0&&(S[Dt]=null,b[Dt].disconnect(bt))}for(let xt=0;xt<j.added.length;xt++){let bt=j.added[xt],Dt=S.indexOf(bt);if(Dt===-1){for(let Kt=0;Kt<b.length;Kt++)if(Kt>=S.length){S.push(bt),Dt=Kt;break}else if(S[Kt]===null){S[Kt]=bt,Dt=Kt;break}if(Dt===-1)break}let mt=b[Dt];mt&&mt.connect(bt)}}function V(j,xt){xt===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(xt.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(i===null)return;let xt=j.near,bt=j.far;x.texture!==null&&(x.depthNear>0&&(xt=x.depthNear),x.depthFar>0&&(bt=x.depthFar)),N.near=R.near=E.near=xt,N.far=R.far=E.far=bt,(P!==N.near||U!==N.far)&&(i.updateRenderState({depthNear:N.near,depthFar:N.far}),P=N.near,U=N.far),N.layers.mask=j.layers.mask|6,E.layers.mask=N.layers.mask&-5,R.layers.mask=N.layers.mask&-3;let Dt=j.parent,mt=N.cameras;V(N,Dt);for(let Kt=0;Kt<mt.length;Kt++)V(mt[Kt],Dt);N.projectionMatrix.copy(E.projectionMatrix),N.projectionMatrixInverse.copy(E.projectionMatrixInverse),A===null&&j.isPerspectiveCamera&&(A={camera:j,fov:j.fov,zoom:j.zoom}),$(j,N,Dt)};function $(j,xt,bt){bt===null?j.matrix.copy(xt.matrixWorld):(j.matrix.copy(bt.matrixWorld),j.matrix.invert(),j.matrix.multiply(xt.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(xt.projectionMatrix),j.projectionMatrixInverse.copy(xt.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=Yo*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(l===null&&d===null))return c},this.setFoveation=function(j){c=j,l!==null&&(l.fixedFoveation=j),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=j)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(N)},this.getCameraTexture=function(j){return g[j]};let J=null;function pt(j,xt){if(u=xt.getViewerPose(h||a),m=xt,u!==null){let bt=u.views;d!==null&&(t.setRenderTargetFramebuffer(y,d.framebuffer),t.setRenderTarget(y));let Dt=!1;bt.length!==N.cameras.length&&(N.cameras.length=0,Dt=!0);for(let Ht=0;Ht<bt.length;Ht++){let ye=bt[Ht],Ee=null;if(d!==null)Ee=d.getViewport(ye);else{let mn=f.getViewSubImage(l,ye);Ee=mn.viewport,Ht===0&&(t.setRenderTargetTextures(y,mn.colorTexture,mn.depthStencilTexture),t.setRenderTarget(y))}let re=L[Ht];re===void 0&&(re=new hn,re.layers.enable(Ht),re.viewport=new be,L[Ht]=re),re.matrix.fromArray(ye.transform.matrix),re.matrix.decompose(re.position,re.quaternion,re.scale),re.projectionMatrix.fromArray(ye.projectionMatrix),re.projectionMatrixInverse.copy(re.projectionMatrix).invert(),re.viewport.set(Ee.x,Ee.y,Ee.width,Ee.height),Ht===0&&(N.matrix.copy(re.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Dt===!0&&N.cameras.push(re)}let mt=i.enabledFeatures;if(mt&&mt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&p){f=n.getBinding();let Ht=f.getDepthInformation(bt[0]);Ht&&Ht.isValid&&Ht.texture&&x.init(Ht,i.renderState)}if(mt&&mt.includes("camera-access")&&p){t.state.unbindTexture(),f=n.getBinding();for(let Ht=0;Ht<bt.length;Ht++){let ye=bt[Ht].camera;if(ye){let Ee=g[ye];Ee||(Ee=new aa,g[ye]=Ee);let re=f.getCameraImage(ye);Ee.sourceTexture=re}}}}for(let bt=0;bt<b.length;bt++){let Dt=S[bt],mt=b[bt];Dt!==null&&mt!==void 0&&mt.update(Dt,xt,h||a)}J&&J(j,xt),xt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:xt}),m=null}let Ft=new ld;Ft.setAnimationLoop(pt),this.setAnimationLoop=function(j){J=j},this.dispose=function(){}}},w_=new de,_d=new qt;_d.set(-1,0,0,0,1,0,0,0,1);function T_(s,t){function e(x,g){x.matrixAutoUpdate===!0&&x.updateMatrix(),g.value.copy(x.matrix)}function n(x,g){g.color.getRGB(x.fogColor.value,l0(s)),g.isFog?(x.fogNear.value=g.near,x.fogFar.value=g.far):g.isFogExp2&&(x.fogDensity.value=g.density)}function i(x,g,_,v,y){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(x,g):g.isMeshLambertMaterial?(r(x,g),g.envMap&&(x.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(x,g),f(x,g)):g.isMeshPhongMaterial?(r(x,g),u(x,g),g.envMap&&(x.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(x,g),l(x,g),g.isMeshPhysicalMaterial&&d(x,g,y)):g.isMeshMatcapMaterial?(r(x,g),m(x,g)):g.isMeshDepthMaterial?r(x,g):g.isMeshDistanceMaterial?(r(x,g),p(x,g)):g.isMeshNormalMaterial?r(x,g):g.isLineBasicMaterial?(a(x,g),g.isLineDashedMaterial&&o(x,g)):g.isPointsMaterial?c(x,g,_,v):g.isSpriteMaterial?h(x,g):g.isShadowMaterial?(x.color.value.copy(g.color),x.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(x,g){x.opacity.value=g.opacity,g.color&&x.diffuse.value.copy(g.color),g.emissive&&x.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(x.map.value=g.map,e(g.map,x.mapTransform)),g.alphaMap&&(x.alphaMap.value=g.alphaMap,e(g.alphaMap,x.alphaMapTransform)),g.bumpMap&&(x.bumpMap.value=g.bumpMap,e(g.bumpMap,x.bumpMapTransform),x.bumpScale.value=g.bumpScale,g.side===xn&&(x.bumpScale.value*=-1)),g.normalMap&&(x.normalMap.value=g.normalMap,e(g.normalMap,x.normalMapTransform),x.normalScale.value.copy(g.normalScale),g.side===xn&&x.normalScale.value.negate()),g.displacementMap&&(x.displacementMap.value=g.displacementMap,e(g.displacementMap,x.displacementMapTransform),x.displacementScale.value=g.displacementScale,x.displacementBias.value=g.displacementBias),g.emissiveMap&&(x.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,x.emissiveMapTransform)),g.specularMap&&(x.specularMap.value=g.specularMap,e(g.specularMap,x.specularMapTransform)),g.alphaTest>0&&(x.alphaTest.value=g.alphaTest);let _=t.get(g),v=_.envMap,y=_.envMapRotation;v&&(x.envMap.value=v,x.envMapRotation.value.setFromMatrix4(w_.makeRotationFromEuler(y)).transpose(),v.isCubeTexture&&v.isRenderTargetTexture===!1&&x.envMapRotation.value.premultiply(_d),x.reflectivity.value=g.reflectivity,x.ior.value=g.ior,x.refractionRatio.value=g.refractionRatio),g.lightMap&&(x.lightMap.value=g.lightMap,x.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,x.lightMapTransform)),g.aoMap&&(x.aoMap.value=g.aoMap,x.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,x.aoMapTransform))}function a(x,g){x.diffuse.value.copy(g.color),x.opacity.value=g.opacity,g.map&&(x.map.value=g.map,e(g.map,x.mapTransform))}function o(x,g){x.dashSize.value=g.dashSize,x.totalSize.value=g.dashSize+g.gapSize,x.scale.value=g.scale}function c(x,g,_,v){x.diffuse.value.copy(g.color),x.opacity.value=g.opacity,x.size.value=g.size*_,x.scale.value=v*.5,g.map&&(x.map.value=g.map,e(g.map,x.uvTransform)),g.alphaMap&&(x.alphaMap.value=g.alphaMap,e(g.alphaMap,x.alphaMapTransform)),g.alphaTest>0&&(x.alphaTest.value=g.alphaTest)}function h(x,g){x.diffuse.value.copy(g.color),x.opacity.value=g.opacity,x.rotation.value=g.rotation,g.map&&(x.map.value=g.map,e(g.map,x.mapTransform)),g.alphaMap&&(x.alphaMap.value=g.alphaMap,e(g.alphaMap,x.alphaMapTransform)),g.alphaTest>0&&(x.alphaTest.value=g.alphaTest)}function u(x,g){x.specular.value.copy(g.specular),x.shininess.value=Math.max(g.shininess,1e-4)}function f(x,g){g.gradientMap&&(x.gradientMap.value=g.gradientMap)}function l(x,g){x.metalness.value=g.metalness,g.metalnessMap&&(x.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,x.metalnessMapTransform)),x.roughness.value=g.roughness,g.roughnessMap&&(x.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,x.roughnessMapTransform)),g.envMap&&(x.envMapIntensity.value=g.envMapIntensity)}function d(x,g,_){x.ior.value=g.ior,g.diffuseRoughness>0&&(x.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(x.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,x.diffuseRoughnessMapTransform))),g.sheen>0&&(x.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),x.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(x.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,x.sheenColorMapTransform)),g.sheenRoughnessMap&&(x.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,x.sheenRoughnessMapTransform))),g.clearcoat>0&&(x.clearcoat.value=g.clearcoat,x.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(x.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,x.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(x.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===xn&&x.clearcoatNormalScale.value.negate())),g.dispersion>0&&(x.dispersion.value=g.dispersion),g.retroreflectivity>0&&(x.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(x.iridescence.value=g.iridescence,x.iridescenceIOR.value=g.iridescenceIOR,x.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,x.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(x.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,x.iridescenceMapTransform)),g.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),g.transmission>0&&(x.transmission.value=g.transmission,x.transmissionSamplerMap.value=_.texture,x.transmissionSamplerSize.value.set(_.width,_.height),g.transmissionMap&&(x.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,x.transmissionMapTransform)),x.thickness.value=g.thickness,g.thicknessMap&&(x.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=g.attenuationDistance,x.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(x.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(x.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=g.specularIntensity,x.specularColor.value.copy(g.specularColor),g.specularColorMap&&(x.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,x.specularColorMapTransform)),g.specularIntensityMap&&(x.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,x.specularIntensityMapTransform))}function m(x,g){g.matcap&&(x.matcap.value=g.matcap)}function p(x,g){let _=t.get(g).light;x.referencePosition.value.setFromMatrixPosition(_.matrixWorld),x.nearDistance.value=_.shadow.camera.near,x.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function E_(s,t,e,n){let i={},r={};function a(_,v){let y=v.program;n.uniformBlockBinding(_,y,i[_.id])}function o(_,v){let y=i[_.id];y===void 0&&(m(_),y=c(_),i[_.id]=y,_.addEventListener("dispose",x));let b=v.program;n.updateUBOMapping(_,b);let S=t.render.frame;r[_.id]!==S&&(h(_),r[_.id]=S)}function c(_){let v=s.createBuffer(),y=_.__size,b=_.usage;return s.bindBuffer(s.UNIFORM_BUFFER,v),s.bufferData(s.UNIFORM_BUFFER,y,b),s.bindBuffer(s.UNIFORM_BUFFER,null),v}function h(_){let v=i[_.id],y=_.uniforms,b=_.__cache;s.bindBuffer(s.UNIFORM_BUFFER,v);for(let S=0,M=y.length;S<M;S++){let w=y[S];if(Array.isArray(w))for(let A=0,E=w.length;A<E;A++)u(w[A],S,A,b);else u(w,S,0,b)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function u(_,v,y,b){if(l(_,v,y,b)===!0){let S=_.__offset,M=_.value;if(Array.isArray(M)){let w=0;for(let A=0;A<M.length;A++){let E=M[A],R=p(E,!0);f(E,_.__data,w),w+=R.storage/Float32Array.BYTES_PER_ELEMENT}}else f(M,_.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,S,_.__data)}}function f(_,v,y){typeof _=="number"||typeof _=="boolean"?v[y]=_:_.isMatrix3?(v[y]=_.elements[0],v[y+1]=_.elements[1],v[y+2]=_.elements[2],v[y+3]=0,v[y+4]=_.elements[3],v[y+5]=_.elements[4],v[y+6]=_.elements[5],v[y+7]=0,v[y+8]=_.elements[6],v[y+9]=_.elements[7],v[y+10]=_.elements[8],v[y+11]=0):ArrayBuffer.isView(_)?v.set(_.subarray(0,v.length-y),y):_.toArray(v,y)}function l(_,v,y,b){let S=_.value,M=v+"_"+y;if(Array.isArray(S)){b[M]===void 0&&(b[M]=[]);let w=b[M],A=!1;for(let E=0;E<S.length;E++)d(S[E],w,E)===!0&&(A=!0);return A}return d(S,b,M)}function d(_,v,y){if(v[y]===void 0)return typeof _=="number"||typeof _=="boolean"?v[y]=_:ArrayBuffer.isView(_)?v[y]=_.slice():v[y]=_.clone(),!0;{let b=v[y];if(typeof _=="number"||typeof _=="boolean"){if(b!==_)return v[y]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(b.equals(_)===!1)return b.copy(_),!0}}return!1}function m(_){let v=_.uniforms,y=0,b=16;for(let M=0,w=v.length;M<w;M++){let A=Array.isArray(v[M])?v[M]:[v[M]];for(let E=0,R=A.length;E<R;E++){let L=A[E],N=Array.isArray(L.value)?L.value:[L.value],P=Array.isArray(v[M])||Array.isArray(L.value),U=y;for(let O=0,W=N.length;O<W;O++){let V=N[O],$=p(V,P),J=y%b,pt=J%$.boundary,Ft=J+pt;y+=pt,Ft!==0&&b-Ft<$.storage&&(y+=b-Ft),O===0&&(U=y),y+=$.storage}let G=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new G((y-U)/Float32Array.BYTES_PER_ELEMENT),L.__offset=U}}let S=y%b;return S>0&&(y+=b-S),_.__size=y,_.__cache={},this}function p(_,v){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=16,y.storage=48):_.isMatrix4?(y.boundary=16,y.storage=64):_.isTexture?kt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(y.boundary=16,y.storage=_.byteLength):kt("WebGLRenderer: Unsupported uniform value type.",_),v===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function x(_){let v=_.target;v.removeEventListener("dispose",x),s.deleteBuffer(i[v.id]),delete i[v.id],delete r[v.id]}function g(){for(let _ in i)s.deleteBuffer(i[_]);i={},r={}}return{bind:a,update:o,dispose:g}}var A_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Mi=null;function R_(){return Mi===null&&(Mi=new Bi(A_,16,16,ms,$e),Mi.name="DFG_LUT",Mi.minFilter=Xe,Mi.magFilter=Xe,Mi.wrapS=mi,Mi.wrapT=mi,Mi.generateMipmaps=!1,Mi.needsUpdate=!0),Mi}var lc=class{constructor(t={}){let{canvas:e=zu(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:h=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:l=!1,outputBufferType:d=wn}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=a;let p=d,x=new Set([Rl,Al,El]),g=new Set([wn,oi,vr,Fs,wl,Tl]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,S=null,M=[],w=[],A=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=yi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,R=!1,L=null,N=null,P=null,U=null;this._outputColorSpace=Ge;let G=0,O=0,W=null,V=-1,$=null,J=new be,pt=new be,Ft=null,j=new ft(0),xt=0,bt=e.width,Dt=e.height,mt=1,Kt=null,Ue=null,Ht=new be(0,0,bt,Dt),ye=new be(0,0,bt,Dt),Ee=!1,re=new hs,mn=new Jo,Qe=!1,zn=!1,ke=new de,di=new B,an=new be,Vn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Xn=!1;function Yn(){return W===null?mt:1}let H=n;function qn(I,k){return e.getContext(I,k)}let Fe,Oe,gt,tn,Ut,Zt,z,C,Y,it,nt,at,ut,Q,tt,lt,F,et,Z,ct,rt,ot,Pt;try{let I={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:h,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Ot,!1),e.addEventListener("webglcontextrestored",jt,!1),e.addEventListener("webglcontextcreationerror",_t,!1),H===null){let k="webgl2";if(H=qn(k,I),H===null)throw qn(k)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}te()}catch(I){throw e.removeEventListener("webglcontextlost",Ot,!1),e.removeEventListener("webglcontextrestored",jt,!1),e.removeEventListener("webglcontextcreationerror",_t,!1),Yt("WebGLRenderer: "+I.message),I}function te(){Fe=new kx(H),Fe.init(),rt=new M_(H,Fe),Oe=new Rx(H,Fe,t,rt),gt=new v_(H,Fe),Oe.reversedDepthBuffer&&l&&gt.buffers.depth.setReversed(!0),N=H.createFramebuffer(),P=H.createFramebuffer(),U=H.createFramebuffer(),tn=new Gx(H),Ut=new r_,Zt=new y_(H,Fe,gt,Ut,Oe,rt,tn),z=new Ux(E),C=new Vm(H),ot=new Ex(H,C),Y=new Bx(H,C,tn,ot),it=new Vx(H,Y,C,ot,tn),et=new Wx(H,Oe,Zt),tt=new Cx(Ut),nt=new s_(E,z,Fe,Oe,ot,tt),at=new T_(E,Ut),ut=new o_,Q=new d_(Fe),F=new Tx(E,z,gt,it,m,c),lt=new __(E,it,Oe),Pt=new E_(H,tn,Oe,gt),Z=new Ax(H,Fe,tn),ct=new Hx(H,Fe,tn),tn.programs=nt.programs,E.capabilities=Oe,E.extensions=Fe,E.properties=Ut,E.renderLists=ut,E.shadowMap=lt,E.state=gt,E.info=tn}p!==wn&&(A=new Yx(p,e.width,e.height,o,i,r));let st=new E0(E,H);this.xr=st,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let I=Fe.get("WEBGL_lose_context");I&&I.loseContext()},this.forceContextRestore=function(){let I=Fe.get("WEBGL_lose_context");I&&I.restoreContext()},this.getPixelRatio=function(){return mt},this.setPixelRatio=function(I){I!==void 0&&(mt=I,this.setSize(bt,Dt,!1))},this.getSize=function(I){return I.set(bt,Dt)},this.setSize=function(I,k,K=!0){if(st.isPresenting){kt("WebGLRenderer: Can't change size while VR device is presenting.");return}bt=I,Dt=k,e.width=Math.floor(I*mt),e.height=Math.floor(k*mt),K===!0&&(e.style.width=I+"px",e.style.height=k+"px"),A!==null&&A.setSize(e.width,e.height),this.setViewport(0,0,I,k)},this.getDrawingBufferSize=function(I){return I.set(bt*mt,Dt*mt).floor()},this.setDrawingBufferSize=function(I,k,K){bt=I,Dt=k,mt=K,e.width=Math.floor(I*K),e.height=Math.floor(k*K),this.setViewport(0,0,I,k)},this.setEffects=function(I){if(p===wn){Yt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(I){for(let k=0;k<I.length;k++)if(I[k].isOutputPass===!0){kt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}A.setEffects(I||[])},this.getCurrentViewport=function(I){return I.copy(J)},this.getViewport=function(I){return I.copy(Ht)},this.setViewport=function(I,k,K,X){I.isVector4?Ht.set(I.x,I.y,I.z,I.w):Ht.set(I,k,K,X),gt.viewport(J.copy(Ht).multiplyScalar(Yn()).round())},this.getScissor=function(I){return I.copy(ye)},this.setScissor=function(I,k,K,X){I.isVector4?ye.set(I.x,I.y,I.z,I.w):ye.set(I,k,K,X),gt.scissor(pt.copy(ye).multiplyScalar(Yn()).round())},this.getScissorTest=function(){return Ee},this.setScissorTest=function(I){gt.setScissorTest(Ee=I)},this.setOpaqueSort=function(I){Kt=I},this.setTransparentSort=function(I){Ue=I},this.getClearColor=function(I){return I.copy(F.getClearColor())},this.setClearColor=function(){F.setClearColor(...arguments)},this.getClearAlpha=function(){return F.getClearAlpha()},this.setClearAlpha=function(){F.setClearAlpha(...arguments)},this.clear=function(I=!0,k=!0,K=!0){let X=0;if(I){let q=!1;if(W!==null){let dt=W.texture.format;q=x.has(dt)}if(q){let dt=W.texture.type,wt=g.has(dt),ht=F.getClearColor(),yt=F.getClearAlpha(),At=ht.r,Jt=ht.g,ae=ht.b;wt?(_[0]=At,_[1]=Jt,_[2]=ae,_[3]=yt,H.clearBufferuiv(H.COLOR,0,_)):(v[0]=At,v[1]=Jt,v[2]=ae,v[3]=yt,H.clearBufferiv(H.COLOR,0,v))}else X|=H.COLOR_BUFFER_BIT}k&&(X|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),K&&(X|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&H.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(I){I.setRenderer(this),L=I},this.dispose=function(){e.removeEventListener("webglcontextlost",Ot,!1),e.removeEventListener("webglcontextrestored",jt,!1),e.removeEventListener("webglcontextcreationerror",_t,!1),F.dispose(),ut.dispose(),Q.dispose(),Zt.dispose(),Ut.dispose(),z.dispose(),it.dispose(),Y.dispose(),ot.dispose(),Pt.dispose(),nt.dispose(),st.dispose(),st.removeEventListener("sessionstart",_f),st.removeEventListener("sessionend",vf),Ss.stop()};function Ot(I){I.preventDefault(),a0("WebGLRenderer: Context Lost."),R=!0}function jt(){a0("WebGLRenderer: Context Restored."),R=!1;let I=tn.autoReset,k=lt.enabled,K=lt.autoUpdate,X=lt.needsUpdate,q=lt.type;te(),tn.autoReset=I,lt.enabled=k,lt.autoUpdate=K,lt.needsUpdate=X,lt.type=q}function _t(I){Yt("WebGLRenderer: A WebGL context could not be created. Reason: ",I.statusMessage)}function Me(I){let k=I.target;k.removeEventListener("dispose",Me),on(k)}function on(I){ts(I),Ut.remove(I)}function ts(I){let k=Ut.get(I).programs;k!==void 0&&(k.forEach(function(K){nt.releaseProgram(K)}),I.isShaderMaterial&&nt.releaseShaderCache(I))}this.renderBufferDirect=function(I,k,K,X,q,dt){k===null&&(k=Vn);let wt=q.isMesh&&q.matrixWorld.determinantAffine()<0,ht=em(I,k,K,X,q);gt.setMaterial(X,wt);let yt=K.index,At=1;if(X.wireframe===!0){if(yt=Y.getWireframeAttribute(K),yt===void 0)return;At=2}let Jt=K.drawRange,ae=K.attributes.position,Tt=Jt.start*At,oe=(Jt.start+Jt.count)*At;dt!==null&&(Tt=Math.max(Tt,dt.start*At),oe=Math.min(oe,(dt.start+dt.count)*At)),yt!==null?(Tt=Math.max(Tt,0),oe=Math.min(oe,yt.count)):ae!=null&&(Tt=Math.max(Tt,0),oe=Math.min(oe,ae.count));let Ze=oe-Tt;if(Ze<0||Ze===1/0)return;ot.setup(q,X,ht,K,yt);let Pe,Ae=Z;if(yt!==null&&(Pe=C.get(yt),Ae=ct,Ae.setIndex(Pe)),q.isMesh)X.wireframe===!0?(gt.setLineWidth(X.wireframeLinewidth*Yn()),Ae.setMode(H.LINES)):Ae.setMode(H.TRIANGLES);else if(q.isLine){let _n=X.linewidth;_n===void 0&&(_n=1),gt.setLineWidth(_n*Yn()),q.isLineSegments?Ae.setMode(H.LINES):q.isLineLoop?Ae.setMode(H.LINE_LOOP):Ae.setMode(H.LINE_STRIP)}else q.isPoints?Ae.setMode(H.POINTS):q.isSprite&&Ae.setMode(H.TRIANGLES);if(q.isBatchedMesh)if(Fe.get("WEBGL_multi_draw"))Ae.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let _n=q._multiDrawStarts,Et=q._multiDrawCounts,Rn=q._multiDrawCount,ge=yt?C.get(yt).bytesPerElement:1,ws=Ut.get(X).currentProgram.getUniforms();for(let vn=0;vn<Rn;vn++)ws.setValue(H,"_gl_DrawID",vn),Ae.render(_n[vn]/ge,Et[vn])}else if(q.isInstancedMesh)Ae.renderInstances(Tt,Ze,q.count);else if(K.isInstancedBufferGeometry){let _n=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,Et=Math.min(K.instanceCount,_n);Ae.renderInstances(Tt,Ze,Et)}else Ae.render(Tt,Ze)};function xf(I,k,K,X){L!==null&&I.isNodeMaterial&&L.setObject(X,I),Qe===!0&&tt.setState(I,K,!1),I.transparent===!0&&I.side===bn&&I.forceSinglePass===!1?(I.side=xn,I.needsUpdate=!0,kr(I,k,X),I.side=ai,I.needsUpdate=!0,kr(I,k,X),I.side=bn):kr(I,k,X)}this.compile=function(I,k,K=null){K===null&&(K=I),L!==null&&L.renderStart(I,k,K),S=Q.get(K),S.init(k),w.push(S),K.traverseVisible(function(q){q.isLight&&q.layers.test(k.layers)&&(S.pushLight(q),q.castShadow&&S.pushShadow(q))}),I!==K&&I.traverseVisible(function(q){q.isLight&&q.layers.test(k.layers)&&(S.pushLight(q),q.castShadow&&S.pushShadow(q))}),S.setupLights(),L!==null&&L.updateLights(S.state.lightsArray),zn=this.localClippingEnabled,Qe=tt.init(this.clippingPlanes,zn),Qe===!0&&tt.setGlobalState(this.clippingPlanes,k),L!==null&&lt.render(S.state.shadowsArray,K,k);let X=new Set;return I.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let dt=q.material;if(dt)if(Array.isArray(dt))for(let wt=0;wt<dt.length;wt++){let ht=dt[wt];xf(ht,K,k,q),X.add(ht)}else xf(dt,K,k,q),X.add(dt)}),S=w.pop(),L!==null&&L.renderEnd(),X},this.compileAsync=function(I,k,K=null){let X=this.compile(I,k,K);return new Promise(q=>{function dt(){if(X.forEach(function(wt){let yt=Ut.get(wt).currentProgram;(yt===void 0||yt.isReady())&&X.delete(wt)}),X.size===0){q(I);return}setTimeout(dt,10)}Fe.get("KHR_parallel_shader_compile")!==null?dt():setTimeout(dt,10)})};let ch=null;function Qp(I){ch&&ch(I)}function _f(){Ss.stop()}function vf(){Ss.start()}let Ss=new ld;Ss.setAnimationLoop(Qp),typeof self<"u"&&Ss.setContext(self),this.setAnimationLoop=function(I){ch=I,st.setAnimationLoop(I),I===null?Ss.stop():Ss.start()},st.addEventListener("sessionstart",_f),st.addEventListener("sessionend",vf),this.render=function(I,k){if(k!==void 0&&k.isCamera!==!0){Yt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;L!==null&&L.renderStart(I,k);let K=st.enabled===!0&&st.isPresenting===!0,X=A!==null&&(W===null||K)&&A.begin(E,W);if(I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),st.enabled===!0&&st.isPresenting===!0&&(A===null||A.isCompositing()===!1)&&(st.cameraAutoUpdate===!0&&st.updateCamera(k),k=st.getCamera()),I.isScene===!0&&I.onBeforeRender(E,I,k,W),S=Q.get(I,w.length),S.init(k),S.state.textureUnits=Zt.getTextureUnits(),w.push(S),ke.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),k.isArrayCamera?mn.setFromArrayCamera(k):re.setFromProjectionMatrix(ke,Zn,k.reversedDepth),zn=this.localClippingEnabled,Qe=tt.init(this.clippingPlanes,zn),b=ut.get(I,M.length),b.init(),M.push(b),this.info.render.frame++,st.enabled===!0&&st.isPresenting===!0){let wt=E.xr.getDepthSensingMesh();wt!==null&&hh(wt,k,-1/0,E.sortObjects)}hh(I,k,0,E.sortObjects),b.finish(),L!==null&&L.updateLights(S.state.lightsArray),E.sortObjects===!0&&b.sort(Kt,Ue),Xn=st.enabled===!1||st.isPresenting===!1||st.hasDepthSensing()===!1,Xn&&F.addToRenderList(b,I),this.info.autoReset===!0&&this.info.reset(),Qe===!0&&tt.beginShadows();let q=S.state.shadowsArray;if(lt.render(q,I,k),Qe===!0&&tt.endShadows(),(X&&A.hasRenderPass())===!1){let wt=b.opaque,ht=b.transmissive;if(S.setupLights(),k.isArrayCamera){let yt=k.cameras;if(ht.length>0)for(let At=0,Jt=yt.length;At<Jt;At++){let ae=yt[At];Mf(wt,ht,I,ae)}Xn&&F.render(I);for(let At=0,Jt=yt.length;At<Jt;At++){let ae=yt[At];yf(b,I,ae,ae.viewport)}}else ht.length>0&&Mf(wt,ht,I,k),Xn&&F.render(I),yf(b,I,k)}W!==null&&O===0&&(Zt.updateMultisampleRenderTarget(W),Zt.updateRenderTargetMipmap(W)),X&&A.end(E),I.isScene===!0&&I.onAfterRender(E,I,k),ot.resetDefaultState(),V=-1,$=null,w.pop(),w.length>0?(S=w[w.length-1],Zt.setTextureUnits(S.state.textureUnits),Qe===!0&&tt.setGlobalState(E.clippingPlanes,S.state.camera)):S=null,M.pop(),M.length>0?b=M[M.length-1]:b=null,L!==null&&L.renderEnd()};function hh(I,k,K,X){if(I.visible===!1)return;if(I.layers.test(k.layers)){if(I.isGroup)K=I.renderOrder;else if(I.isLOD)I.autoUpdate===!0&&I.update(k);else if(I.isLight)S.pushLight(I),I.castShadow&&S.pushShadow(I);else if(I.isSprite){let wt=k.isArrayCamera?mn:re;if(!I.frustumCulled||I.intersectsFrustum(wt)){X&&an.setFromMatrixPosition(I.matrixWorld).applyMatrix4(ke);let ht=it.update(I),yt=I.material;yt.visible&&b.push(I,ht,yt,K,an.z,null,k)}}else if(I.isMesh||I.isLine||I.isPoints){let wt=k.isArrayCamera?mn:re;if(!I.frustumCulled||I.intersectsFrustum(wt)){let ht=it.update(I),yt=I.material;if(X&&(I.boundingSphere!==void 0?(I.boundingSphere===null&&I.computeBoundingSphere(),an.copy(I.boundingSphere.center)):(ht.boundingSphere===null&&ht.computeBoundingSphere(),an.copy(ht.boundingSphere.center)),an.applyMatrix4(I.matrixWorld).applyMatrix4(ke)),Array.isArray(yt)){let At=ht.groups;for(let Jt=0,ae=At.length;Jt<ae;Jt++){let Tt=At[Jt],oe=yt[Tt.materialIndex];oe&&oe.visible&&b.push(I,ht,oe,K,an.z,Tt,k)}}else yt.visible&&b.push(I,ht,yt,K,an.z,null,k)}}}let dt=I.children;for(let wt=0,ht=dt.length;wt<ht;wt++)hh(dt[wt],k,K,X)}function yf(I,k,K,X){let{opaque:q,transmissive:dt,transparent:wt}=I;S.setupLightsView(K),Qe===!0&&tt.setGlobalState(E.clippingPlanes,K),X&&gt.viewport(J.copy(X)),q.length>0&&oo(q,k,K),dt.length>0&&oo(dt,k,K),wt.length>0&&oo(wt,k,K),gt.buffers.depth.setTest(!0),gt.buffers.depth.setMask(!0),gt.buffers.color.setMask(!0),gt.setPolygonOffset(!1)}function Mf(I,k,K,X){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[X.id]===void 0){let Tt=Fe.has("EXT_color_buffer_half_float")||Fe.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[X.id]=new Ve(1,1,{generateMipmaps:!0,type:Tt?$e:wn,minFilter:Sn,samples:Math.max(4,Oe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ie.workingColorSpace})}let dt=S.state.transmissionRenderTarget[X.id],wt=X.viewport||J;dt.setSize(wt.z*E.transmissionResolutionScale,wt.w*E.transmissionResolutionScale);let ht=E.getRenderTarget(),yt=E.getActiveCubeFace(),At=E.getActiveMipmapLevel();E.setRenderTarget(dt),E.getClearColor(j),xt=E.getClearAlpha(),xt<1&&E.setClearColor(16777215,.5),E.clear(),Xn&&F.render(K);let Jt=E.toneMapping;E.toneMapping=yi;let ae=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),S.setupLightsView(X),Qe===!0&&tt.setGlobalState(E.clippingPlanes,X),oo(I,K,X),Zt.updateMultisampleRenderTarget(dt),Zt.updateRenderTargetMipmap(dt),Fe.has("WEBGL_multisampled_render_to_texture")===!1){let Tt=!1;for(let oe=0,Ze=k.length;oe<Ze;oe++){let Pe=k[oe],{object:Ae,geometry:_n,material:Et,group:Rn}=Pe;if(Et.side===bn&&Ae.layers.test(X.layers)){let ge=Et.side;Et.side=xn,Et.needsUpdate=!0,bf(Ae,K,X,_n,Et,Rn),Et.side=ge,Et.needsUpdate=!0,Tt=!0}}Tt===!0&&(Zt.updateMultisampleRenderTarget(dt),Zt.updateRenderTargetMipmap(dt))}E.setRenderTarget(ht,yt,At),E.setClearColor(j,xt),ae!==void 0&&(X.viewport=ae),E.toneMapping=Jt}function oo(I,k,K){let X=k.isScene===!0?k.overrideMaterial:null;for(let q=0,dt=I.length;q<dt;q++){let wt=I[q],{object:ht,geometry:yt,group:At}=wt,Jt=wt.material;Jt.allowOverride===!0&&X!==null&&(Jt=X),ht.layers.test(K.layers)&&bf(ht,k,K,yt,Jt,At)}}function bf(I,k,K,X,q,dt){L!==null&&q.isNodeMaterial&&L.setObject(I,q),I.onBeforeRender(E,k,K,X,q,dt),I.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,I.matrixWorld),I.normalMatrix.getNormalMatrix(I.modelViewMatrix),q.onBeforeRender(E,k,K,X,I,dt),q.transparent===!0&&q.side===bn&&q.forceSinglePass===!1?(q.side=xn,q.needsUpdate=!0,E.renderBufferDirect(K,k,X,q,I,dt),q.side=ai,q.needsUpdate=!0,E.renderBufferDirect(K,k,X,q,I,dt),q.side=bn):E.renderBufferDirect(K,k,X,q,I,dt),I.onAfterRender(E,k,K,X,q,dt)}function Sf(I){let k=0;for(let K of I)K.texture!==null&&k++;return k}function kr(I,k,K){k.isScene!==!0&&(k=Vn);let X=Ut.get(I),q=S.state.lights,dt=S.state.shadowsArray,wt=q.state.version,ht=nt.getParameters(I,q.state,dt,k,K,S.state.lightProbeGridArray),yt=nt.getProgramCacheKey(ht),At=X.programs;X.environment=I.isMeshStandardMaterial||I.isMeshLambertMaterial||I.isMeshPhongMaterial?k.environment:null,X.fog=k.fog;let Jt=I.isMeshStandardMaterial||I.isMeshLambertMaterial&&!I.envMap||I.isMeshPhongMaterial&&!I.envMap;X.envMap=z.get(I.envMap||X.environment,Jt),X.envMapRotation=X.environment!==null&&I.envMap===null?k.environmentRotation:I.envMapRotation,At===void 0&&(I.addEventListener("dispose",Me),At=new Map,X.programs=At,X.programVariants=new Map);let ae=At.get(yt);if(ae!==void 0){if(X.currentProgram===ae&&X.lightsStateVersion===wt)return Tf(I,ht),ae}else ht.uniforms=nt.getUniforms(I),L!==null&&I.isNodeMaterial&&L.build(I,K,ht),I.onBeforeCompile(ht,E),ae=nt.acquireProgram(ht,yt),At.set(yt,ae),X.uniforms=ht.uniforms;let Tt=X.uniforms;return(!I.isShaderMaterial&&!I.isRawShaderMaterial||I.clipping===!0)&&(Tt.clippingPlanes=tt.uniform),Tf(I,ht),X.needsLights=im(I),X.lightsStateVersion=wt,X.needsLights&&(Tt.ambientLightColor.value=q.state.ambient,Tt.lightProbe.value=q.state.probe,Tt.sunLights.value=q.state.sun,Tt.sunLightShadows.value=q.state.sunShadow,Tt.directionalLights.value=q.state.directional,Tt.directionalLightShadows.value=q.state.directionalShadow,Tt.spotLights.value=q.state.spot,Tt.spotLightShadows.value=q.state.spotShadow,Tt.rectAreaLights.value=q.state.rectArea,Tt.ltc_1.value=q.state.rectAreaLTC1,Tt.ltc_2.value=q.state.rectAreaLTC2,Tt.pointLights.value=q.state.point,Tt.pointLightShadows.value=q.state.pointShadow,Tt.hemisphereLights.value=q.state.hemi,Tt.sunShadowMatrix.value=q.state.sunShadowMatrix,Tt.sunShadowCascade.value=q.state.sunShadowCascade,Tt.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Tt.spotLightMatrix.value=q.state.spotLightMatrix,Tt.spotLightMap.value=q.state.spotLightMap,Tt.pointShadowMatrix.value=q.state.pointShadowMatrix),X.numLightProbeGrids=Sf(S.state.lightProbeGridArray),X.currentProgram=ae,X.uniformsList=null,ae}function tm(I,k,K,X,q){let dt=Ut.get(I),wt=dt.currentProgram.id+","+X+","+q,ht=dt.programVariants.get(wt);return ht===void 0?(ht=kr(I,k,K),dt.programVariants.set(wt,ht)):(dt.currentProgram=ht,dt.uniformsList=null,dt.outputColorSpace=X,dt.toneMapping=q),ht}function wf(I){if(I.uniformsList===null){let k=I.currentProgram.getUniforms();I.uniformsList=Mr.seqWithValue(k.seq,I.uniforms)}return I.uniformsList}function Tf(I,k){let K=Ut.get(I);K.outputColorSpace=k.outputColorSpace,K.batching=k.batching,K.batchingColor=k.batchingColor,K.instancing=k.instancing,K.instancingColor=k.instancingColor,K.instancingMorph=k.instancingMorph,K.skinning=k.skinning,K.morphTargets=k.morphTargets,K.morphNormals=k.morphNormals,K.morphColors=k.morphColors,K.morphTargetsCount=k.morphTargetsCount,K.numClippingPlanes=k.numClippingPlanes,K.numIntersection=k.numClipIntersection,K.vertexAlphas=k.vertexAlphas,K.vertexTangents=k.vertexTangents,K.toneMapping=k.toneMapping}function em(I,k,K,X,q){k.isScene!==!0&&(k=Vn),Zt.resetTextureUnits();let dt=k.fog,wt=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?k.environment:null,ht=W===null?E.outputColorSpace:W.isXRRenderTarget===!0?W.texture.colorSpace:ie.workingColorSpace,yt=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,At=z.get(X.envMap||wt,yt),Jt=X.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,ae=!!K.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Tt=!!K.morphAttributes.position,oe=!!K.morphAttributes.normal,Ze=!!K.morphAttributes.color,Pe=yi;X.toneMapped&&(W===null||W.isXRRenderTarget===!0)&&(Pe=E.toneMapping);let Ae=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,_n=Ae!==void 0?Ae.length:0,Et=Ut.get(X),Rn=S.state.lights;if(Qe===!0&&(zn===!0||I!==$)){let Be=I===$&&X.id===V;tt.setState(X,I,Be)}let ge=!1,ws=!1;X.version===Et.__version?Et.needsLights&&Et.lightsStateVersion!==Rn.state.version||q.isBatchedMesh&&Et.batching===!1||!q.isBatchedMesh&&Et.batching===!0||q.isBatchedMesh&&Et.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Et.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Et.instancing===!1||!q.isInstancedMesh&&Et.instancing===!0||q.isSkinnedMesh&&Et.skinning===!1||!q.isSkinnedMesh&&Et.skinning===!0||q.isInstancedMesh&&Et.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Et.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Et.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Et.instancingMorph===!1&&q.morphTexture!==null||Et.envMap!==At||X.fog===!0&&Et.fog!==dt||Et.numClippingPlanes!==void 0&&(Et.numClippingPlanes!==tt.numPlanes||Et.numIntersection!==tt.numIntersection)||Et.vertexAlphas!==Jt||Et.vertexTangents!==ae||Et.morphTargets!==Tt||Et.morphNormals!==oe||Et.morphColors!==Ze||Et.morphTargetsCount!==_n||Et.numLightProbeGrids!==Sf(S.state.lightProbeGridArray)?ge=!0:(Et.outputColorSpace!==ht||Et.toneMapping!==Pe)&&(ws=!0):(ge=!0,Et.__version=X.version);let vn=Et.currentProgram;(ge===!0||ws===!0)&&(vn=ws===!0?tm(X,k,q,ht,Pe):kr(X,k,q),L&&X.isNodeMaterial&&L.onUpdateProgram(X,vn,Et));let lo=!1,es=!1,Ts=!1,ue=vn.getUniforms(),gn=Et.uniforms;if(gt.useProgram(vn.program)&&(lo=!0,es=!0,Ts=!0),X.id!==V&&(V=X.id,es=!0),lo||$!==I){gt.buffers.depth.getReversed()&&I.reversedDepth!==!0&&(I._reversedDepth=!0,I.updateProjectionMatrix()),ue.setValue(H,"projectionMatrix",I.projectionMatrix),ue.setValue(H,"viewMatrix",I.matrixWorldInverse);let ln=ue.map.cameraPosition;ln!==void 0&&ln.setValue(H,di.setFromMatrixPosition(I.matrixWorld)),Oe.logarithmicDepthBuffer&&ue.setValue(H,"logDepthBufFC",2/(Math.log(I.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&ue.setValue(H,"isOrthographic",I.isOrthographicCamera===!0),$!==I&&($=I,es=!0,Ts=!0)}if(Et.needsLights&&(Rn.state.sunShadowMap.length>0&&ue.setValue(H,"sunShadowMap",Rn.state.sunShadowMap,Zt),Rn.state.directionalShadowMap.length>0&&ue.setValue(H,"directionalShadowMap",Rn.state.directionalShadowMap,Zt),Rn.state.spotShadowMap.length>0&&ue.setValue(H,"spotShadowMap",Rn.state.spotShadowMap,Zt),Rn.state.pointShadowMap.length>0&&ue.setValue(H,"pointShadowMap",Rn.state.pointShadowMap,Zt)),q.isSkinnedMesh){ue.setOptional(H,q,"bindMatrix"),ue.setOptional(H,q,"bindMatrixInverse");let Be=q.skeleton;Be&&(Be.boneTexture===null&&Be.computeBoneTexture(),ue.setValue(H,"boneTexture",Be.boneTexture,Zt))}q.isBatchedMesh&&(ue.setOptional(H,q,"batchingTexture"),ue.setValue(H,"batchingTexture",q._matricesTexture,Zt),ue.setOptional(H,q,"batchingIdTexture"),ue.setValue(H,"batchingIdTexture",q._indirectTexture,Zt),ue.setOptional(H,q,"batchingColorTexture"),q._colorsTexture!==null&&ue.setValue(H,"batchingColorTexture",q._colorsTexture,Zt));let ei=K.morphAttributes;if((ei.position!==void 0||ei.normal!==void 0||ei.color!==void 0)&&et.update(q,K,vn),(es||Et.receiveShadow!==q.receiveShadow)&&(Et.receiveShadow=q.receiveShadow,ue.setValue(H,"receiveShadow",q.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&k.environment!==null&&(gn.envMapIntensity.value=k.environmentIntensity),gn.dfgLUT!==void 0&&(gn.dfgLUT.value=R_()),es){if(ue.setValue(H,"toneMappingExposure",E.toneMappingExposure),Et.needsLights&&nm(gn,Ts),dt&&X.fog===!0&&at.refreshFogUniforms(gn,dt),at.refreshMaterialUniforms(gn,X,mt,Dt,S.state.transmissionRenderTarget[I.id]),Et.needsLights&&Et.numLightProbeGrids>0){let Be=y,ln=0;for(let Ii of S.state.lightProbeGridArray)Ii.texture!==null&&(Be.textures[ln]=Ii.texture,Be.min[ln]=Ii.boundingBox.min,Be.max[ln]=Ii.boundingBox.max,Be.resolution[ln]=Ii.resolution,ln++);for(let Ii in Be)Be[Ii].length=ln;gn.probesSH.value=Be.textures,gn.probesMin.value=Be.min,gn.probesMax.value=Be.max,gn.probesResolution.value=Be.resolution}Mr.upload(H,wf(Et),gn,Zt)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Mr.upload(H,wf(Et),gn,Zt),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&ue.setValue(H,"center",q.center),ue.setValue(H,"modelViewMatrix",q.modelViewMatrix),ue.setValue(H,"normalMatrix",q.normalMatrix),ue.setValue(H,"modelMatrix",q.matrixWorld),X.uniformsGroups!==void 0){let Be=X.uniformsGroups;for(let ln=0,Ii=Be.length;ln<Ii;ln++){let Af=Be[ln];Pt.update(Af,vn),Pt.bind(Af,vn)}}return vn}function nm(I,k){I.ambientLightColor.needsUpdate=k,I.lightProbe.needsUpdate=k,I.sunLights.needsUpdate=k,I.sunLightShadows.needsUpdate=k,I.directionalLights.needsUpdate=k,I.directionalLightShadows.needsUpdate=k,I.pointLights.needsUpdate=k,I.pointLightShadows.needsUpdate=k,I.spotLights.needsUpdate=k,I.spotLightShadows.needsUpdate=k,I.rectAreaLights.needsUpdate=k,I.hemisphereLights.needsUpdate=k}function im(I){return I.isMeshLambertMaterial||I.isMeshToonMaterial||I.isMeshPhongMaterial||I.isMeshStandardMaterial||I.isShadowMaterial||I.isShaderMaterial&&I.lights===!0}this.getActiveCubeFace=function(){return G},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return W},this.setRenderTargetTextures=function(I,k,K){let X=Ut.get(I);X.__autoAllocateDepthBuffer=I.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Ut.get(I.texture).__webglTexture=k,Ut.get(I.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:K,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(I,k){let K=Ut.get(I);K.__webglFramebuffer=k,K.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(I,k=0,K=0){W=I,G=k,O=K;let X=null,q=!1,dt=!1;if(I){let ht=Ut.get(I);if(ht.__useDefaultFramebuffer!==void 0){gt.bindFramebuffer(H.FRAMEBUFFER,ht.__webglFramebuffer),J.copy(I.viewport),pt.copy(I.scissor),Ft=I.scissorTest,gt.viewport(J),gt.scissor(pt),gt.setScissorTest(Ft),V=-1;return}else if(ht.__webglFramebuffer===void 0)Zt.setupRenderTarget(I);else if(ht.__hasExternalTextures)Zt.rebindTextures(I,Ut.get(I.texture).__webglTexture,Ut.get(I.depthTexture).__webglTexture);else if(I.depthBuffer){let Jt=I.depthTexture;if(ht.__boundDepthTexture!==Jt){if(Jt!==null&&Ut.has(Jt)&&(I.width!==Jt.image.width||I.height!==Jt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Zt.setupDepthRenderbuffer(I)}}let yt=I.texture;(yt.isData3DTexture||yt.isDataArrayTexture||yt.isCompressedArrayTexture)&&(dt=!0);let At=Ut.get(I).__webglFramebuffer;I.isWebGLCubeRenderTarget?(Array.isArray(At[k])?X=At[k][K]:X=At[k],q=!0):I.samples>0&&Zt.useMultisampledRTT(I)===!1?X=Ut.get(I).__webglMultisampledFramebuffer:Array.isArray(At)?X=At[K]:X=At,J.copy(I.viewport),pt.copy(I.scissor),Ft=I.scissorTest}else J.copy(Ht).multiplyScalar(mt).floor(),pt.copy(ye).multiplyScalar(mt).floor(),Ft=Ee;if(K!==0&&(X=N),gt.bindFramebuffer(H.FRAMEBUFFER,X)&&gt.drawBuffers(I,X),gt.viewport(J),gt.scissor(pt),gt.setScissorTest(Ft),q){let ht=Ut.get(I.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+k,ht.__webglTexture,K)}else if(dt){let ht=k;for(let yt=0;yt<I.textures.length;yt++){let At=Ut.get(I.textures[yt]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+yt,At.__webglTexture,K,ht)}}else if(I!==null&&K!==0){let ht=Ut.get(I.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,ht.__webglTexture,K)}V=-1};function Ef(I){let k=Ut.get(I);return(k.__readFormat!==I.format||k.__readType!==I.type)&&(k.__readFormat=I.format,k.__readType=I.type,k.__formatReadable=Oe.textureFormatReadable(I.format),k.__typeReadable=Oe.textureTypeReadable(I.type)),k}this.readRenderTargetPixels=function(I,k,K,X,q,dt,wt,ht=0){if(!(I&&I.isWebGLRenderTarget)){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=Ut.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&wt!==void 0&&(yt=yt[wt],Array.isArray(yt)&&(yt=yt[0])),yt){gt.bindFramebuffer(H.FRAMEBUFFER,yt);try{let At=I.textures[ht],Jt=At.format,ae=At.type;I.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+ht);let Tt=Ef(At);if(Tt.__formatReadable===!1){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Tt.__typeReadable===!1){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=I.width-X&&K>=0&&K<=I.height-q&&H.readPixels(k,K,X,q,rt.convert(Jt),rt.convert(ae),dt)}finally{let At=W!==null?Ut.get(W).__webglFramebuffer:null;gt.bindFramebuffer(H.FRAMEBUFFER,At)}}},this.readRenderTargetPixelsAsync=async function(I,k,K,X,q,dt,wt,ht=0){if(!(I&&I.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=Ut.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&wt!==void 0&&(yt=yt[wt],Array.isArray(yt)&&(yt=yt[0])),yt)if(k>=0&&k<=I.width-X&&K>=0&&K<=I.height-q){gt.bindFramebuffer(H.FRAMEBUFFER,yt);let At=I.textures[ht],Jt=At.format,ae=At.type;I.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+ht);let Tt=Ef(At);if(Tt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Tt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let oe=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,oe),H.bufferData(H.PIXEL_PACK_BUFFER,dt.byteLength,H.STREAM_READ),H.readPixels(k,K,X,q,rt.convert(Jt),rt.convert(ae),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null);let Ze=W!==null?Ut.get(W).__webglFramebuffer:null;gt.bindFramebuffer(H.FRAMEBUFFER,Ze);let Pe=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await Du(H,Pe,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,oe),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,dt),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(oe),H.deleteSync(Pe),dt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(I,k=null,K=0){let X=Math.pow(2,-K),q=Math.floor(I.image.width*X),dt=Math.floor(I.image.height*X),wt=k!==null?k.x:0,ht=k!==null?k.y:0;Zt.setTexture2D(I,0),H.copyTexSubImage2D(H.TEXTURE_2D,K,0,0,wt,ht,q,dt),gt.unbindTexture()},this.copyTextureToTexture=function(I,k,K=null,X=null,q=0,dt=0){let wt,ht,yt,At,Jt,ae,Tt,oe,Ze,Pe=I.isCompressedTexture?I.mipmaps[dt]:I.image;if(K!==null)wt=K.max.x-K.min.x,ht=K.max.y-K.min.y,yt=K.isBox3?K.max.z-K.min.z:1,At=K.min.x,Jt=K.min.y,ae=K.isBox3?K.min.z:0;else{let ue=Math.pow(2,-q);wt=Math.floor(Pe.width*ue),ht=Math.floor(Pe.height*ue),I.isDataArrayTexture?yt=Pe.depth:I.isData3DTexture?yt=Math.floor(Pe.depth*ue):yt=1,At=0,Jt=0,ae=0}X!==null?(Tt=X.x,oe=X.y,Ze=X.z):(Tt=0,oe=0,Ze=0);let Ae=rt.convert(k.format),_n=rt.convert(k.type),Et;k.isData3DTexture?(Zt.setTexture3D(k,0),Et=H.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(Zt.setTexture2DArray(k,0),Et=H.TEXTURE_2D_ARRAY):(Zt.setTexture2D(k,0),Et=H.TEXTURE_2D),gt.activeTexture(H.TEXTURE0),gt.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,k.flipY),gt.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),gt.pixelStorei(H.UNPACK_ALIGNMENT,k.unpackAlignment);let Rn=gt.getParameter(H.UNPACK_ROW_LENGTH),ge=gt.getParameter(H.UNPACK_IMAGE_HEIGHT),ws=gt.getParameter(H.UNPACK_SKIP_PIXELS),vn=gt.getParameter(H.UNPACK_SKIP_ROWS),lo=gt.getParameter(H.UNPACK_SKIP_IMAGES);gt.pixelStorei(H.UNPACK_ROW_LENGTH,Pe.width),gt.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Pe.height),gt.pixelStorei(H.UNPACK_SKIP_PIXELS,At),gt.pixelStorei(H.UNPACK_SKIP_ROWS,Jt),gt.pixelStorei(H.UNPACK_SKIP_IMAGES,ae);let es=I.isDataArrayTexture||I.isData3DTexture,Ts=k.isDataArrayTexture||k.isData3DTexture;if(I.isDepthTexture){let ue=Ut.get(I),gn=Ut.get(k),ei=Ut.get(ue.__renderTarget),Be=Ut.get(gn.__renderTarget);gt.bindFramebuffer(H.READ_FRAMEBUFFER,ei.__webglFramebuffer),gt.bindFramebuffer(H.DRAW_FRAMEBUFFER,Be.__webglFramebuffer);for(let ln=0;ln<yt;ln++)es&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Ut.get(I).__webglTexture,q,ae+ln),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Ut.get(k).__webglTexture,dt,Ze+ln)),H.blitFramebuffer(At,Jt,At+wt,Jt+ht,Tt,oe,Tt+wt,oe+ht,H.DEPTH_BUFFER_BIT,H.NEAREST);gt.bindFramebuffer(H.READ_FRAMEBUFFER,null),gt.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(q!==0||I.isRenderTargetTexture||Ut.has(I)){let ue=Ut.get(I),gn=Ut.get(k);gt.bindFramebuffer(H.READ_FRAMEBUFFER,P),gt.bindFramebuffer(H.DRAW_FRAMEBUFFER,U);for(let ei=0;ei<yt;ei++)es?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,ue.__webglTexture,q,ae+ei):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,ue.__webglTexture,q),Ts?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,gn.__webglTexture,dt,Ze+ei):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,gn.__webglTexture,dt),q!==0?H.blitFramebuffer(At,Jt,At+wt,Jt+ht,Tt,oe,Tt+wt,oe+ht,H.COLOR_BUFFER_BIT,H.NEAREST):Ts?H.copyTexSubImage3D(Et,dt,Tt,oe,Ze+ei,At,Jt,wt,ht):H.copyTexSubImage2D(Et,dt,Tt,oe,At,Jt,wt,ht);gt.bindFramebuffer(H.READ_FRAMEBUFFER,null),gt.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else Ts?I.isDataTexture||I.isData3DTexture?H.texSubImage3D(Et,dt,Tt,oe,Ze,wt,ht,yt,Ae,_n,Pe.data):k.isCompressedArrayTexture?H.compressedTexSubImage3D(Et,dt,Tt,oe,Ze,wt,ht,yt,Ae,Pe.data):H.texSubImage3D(Et,dt,Tt,oe,Ze,wt,ht,yt,Ae,_n,Pe):I.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,dt,Tt,oe,wt,ht,Ae,_n,Pe.data):I.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,dt,Tt,oe,Pe.width,Pe.height,Ae,Pe.data):H.texSubImage2D(H.TEXTURE_2D,dt,Tt,oe,wt,ht,Ae,_n,Pe);gt.pixelStorei(H.UNPACK_ROW_LENGTH,Rn),gt.pixelStorei(H.UNPACK_IMAGE_HEIGHT,ge),gt.pixelStorei(H.UNPACK_SKIP_PIXELS,ws),gt.pixelStorei(H.UNPACK_SKIP_ROWS,vn),gt.pixelStorei(H.UNPACK_SKIP_IMAGES,lo),dt===0&&k.generateMipmaps===!0&&k.mipmapsAutoUpdate===!0&&H.generateMipmap(Et),gt.unbindTexture()},this.initRenderTarget=function(I){Ut.get(I).__webglFramebuffer===void 0&&Zt.setupRenderTarget(I)},this.initTexture=function(I){I.isCubeTexture?Zt.setTextureCube(I,0):I.isData3DTexture?Zt.setTexture3D(I,0):I.isDataArrayTexture||I.isCompressedArrayTexture?Zt.setTexture2DArray(I,0):Zt.setTexture2D(I,0),gt.unbindTexture()},this.resetState=function(){G=0,O=0,W=null,gt.reset(),ot.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Zn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ie._getDrawingBufferColorSpace(t),e.unpackColorSpace=ie._getUnpackColorSpace()}};function C_(s){let t=s>>>0;return function(){t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var Lt=class s{constructor(t=1){this.f=C_(t|0)}next(){return this.f()}range(t,e){return t+(e-t)*this.f()}int(t,e){return t+Math.floor((e-t+1)*this.f())}chance(t){return this.f()<t}pick(t){return t[Math.floor(this.f()*t.length)]}sign(){return this.f()<.5?-1:1}weighted(t){let e=0;for(let[,i]of t)e+=i;let n=this.f()*e;for(let[i,r]of t)if(n-=r,n<=0)return i;return t[t.length-1][0]}fork(t){return new s(wr(Math.floor(this.f()*1e9),t|0))}};function wr(s,t=0,e=0){let n=Math.imul(s|0,668265261)^Math.imul(t|0,374761393)^Math.imul(e|0,2654435761);return n=Math.imul(n^n>>>15,2246822507),n=Math.imul(n^n>>>13,3266489909),(n^n>>>16)>>>0}function je(s,t=0,e=0){return wr(s,t,e)/4294967296}function vd(s){return s*s*(3-2*s)}function Fa(s,t,e=0){let n=Math.floor(s),i=Math.floor(t),r=s-n,a=t-i,o=je(n,i,e),c=je(n+1,i,e),h=je(n,i+1,e),u=je(n+1,i+1,e),f=vd(r),l=vd(a);return o+(c-o)*f+(h-o)*l+(o-c-h+u)*f*l}var Xt=(s,t,e)=>s<t?t:s>e?e:s,Ye=(s,t,e)=>s+(t-s)*e,Si=(s,t,e)=>{let n=Xt((e-s)/(t-s),0,1);return n*n*(3-2*n)};var D=512,He=256,T={},Nn=[],Er=[];function Mt(s,t,e){T[s]=Er.length,Nn.push({name:s,...t}),Er.push({name:s,draw:e})}var R0=class{constructor(){this.cA=Tr(D),this.a=this.cA.getContext("2d",{willReadFrequently:!0}),this.cG=Tr(D),this.g=this.cG.getContext("2d",{willReadFrequently:!0}),this.cE=Tr(D),this.e=this.cE.getContext("2d",{willReadFrequently:!0}),this.cH=Tr(D),this.h=this.cH.getContext("2d",{willReadFrequently:!0}),this.cEs=Tr(He),this.es=this.cEs.getContext("2d",{willReadFrequently:!0}),this.cHs=Tr(He),this.hs=this.cHs.getContext("2d",{willReadFrequently:!0})}reset(t){this.rng=new Lt(t);for(let e of[this.a,this.g,this.e,this.h])e.setTransform(1,0,0,1,0,0),e.globalAlpha=1,e.globalCompositeOperation="source-over";this.a.fillStyle="#808080",this.a.fillRect(0,0,D,D),this.g.fillStyle="#000",this.g.fillRect(0,0,D,D),this.e.fillStyle="#000",this.e.fillRect(0,0,D,D),this.h.fillStyle="#fff",this.h.fillRect(0,0,D,D)}rect(t,e,n,i,r,a=null){this.a.fillStyle=r,this.a.fillRect(t,e,n,i),a!==null&&(this.g.fillStyle=A0(a),this.g.fillRect(t,e,n,i))}gloss(t,e,n,i,r){this.g.fillStyle=A0(r),this.g.fillRect(t,e,n,i)}light(t,e,n,i,r,a){this.e.fillStyle=r,this.e.fillRect(t,e,n,i),this.h.fillStyle=A0(Math.max(1,Math.min(254,Math.round(a*255)))),this.h.fillRect(t,e,n,i)}noise(t=18,e=.5,n=2){let i=this.rng,r=this.a;for(let a=0;a<D*D/(n*n*3);a++){let o=Math.floor(i.next()*t*2-t);r.fillStyle=o>0?`rgba(255,255,255,${o/t*e*.25})`:`rgba(0,0,0,${-o/t*e*.3})`,r.fillRect(Math.floor(i.next()*D),Math.floor(i.next()*D),n,n)}}streaks(t=40,e=.08,n="0,0,0"){let i=this.rng,r=this.a;for(let a=0;a<t;a++){let o=i.next()*D,c=i.next()*D,h=2+i.next()*10,u=30+i.next()*160,f=r.createLinearGradient(0,c,0,c+u);f.addColorStop(0,`rgba(${n},${e})`),f.addColorStop(1,`rgba(${n},0)`),r.fillStyle=f,r.fillRect(o,c,h,u)}}toLayers(t,e,n,i=!1){let r=this.a.getImageData(0,0,D,D).data,a=this.g.getImageData(0,0,D,D).data,o=n*D*D*4;for(let f=0;f<D;f++){let l=f*D*4,d=o+(D-1-f)*D*4;for(let m=0;m<D*4;m+=4)t[d+m]=r[l+m],t[d+m+1]=r[l+m+1],t[d+m+2]=r[l+m+2],t[d+m+3]=a[l+m]}this.es.imageSmoothingEnabled=!0,this.es.clearRect(0,0,He,He),this.es.drawImage(this.cE,0,0,He,He),this.hs.imageSmoothingEnabled=!1,this.hs.drawImage(this.cH,0,0,He,He);let c=this.es.getImageData(0,0,He,He).data,h=this.hs.getImageData(0,0,He,He).data,u=n*He*He*4;for(let f=0;f<He;f++){let l=f*He*4,d=u+(He-1-f)*He*4;for(let m=0;m<He*4;m+=4){let p=1;if(i){let x=(f*2*D+(m>>2)*2)*4,g=(r[x]*.3+r[x+1]*.55+r[x+2]*.15)/255;p=.82*(.3+.7*Math.min(1,g/.75))}e[d+m]=c[l+m]*p,e[d+m+1]=c[l+m+1]*p,e[d+m+2]=c[l+m+2]*p,e[d+m+3]=h[l+m]}}}};function Tr(s){let t=document.createElement("canvas");return t.width=t.height=s,t}var A0=s=>`rgb(${s|0},${s|0},${s|0})`,I_=(s,t,e)=>`rgb(${s|0},${t|0},${e|0})`;function Pn(s,t){let e=parseInt(s.slice(1),16),n=Math.min(255,(e>>16&255)*t),i=Math.min(255,(e>>8&255)*t),r=Math.min(255,(e&255)*t);return I_(n,i,r)}var fc=["#ffd9a0","#ffcf8a","#ffe2b8","#ffc77a","#fff0d0"],yd=["#e8f4ff","#f4fbff","#d8ecff","#fffaf0"],P_=["#9fc4ff","#b8a8ff"];function C0(s,t){return t==="office"?s.chance(.85)?s.pick(yd):s.pick(fc):t==="home"?s.chance(.1)?s.pick(P_):s.chance(.7)?s.pick(fc):s.pick(yd):t==="shop"?s.pick(["#fff6e8","#ffffff","#ffe8c8"]):s.pick(fc)}function Ar(s,t,e,n,i,r={}){let a=s.rng;s.wins&&s.wins.push([t,e,n,i,r.kind??"home"]);let o=r.frame??"#b9bdc2",c=r.frameW??3;s.rect(t,e,n,i,o,120);let h=t+c,u=e+c,f=n-c*2,l=i-c*2,d=s.a.createLinearGradient(h,u,h+f*.3,u+l),m=r.glass??"#3e5466";d.addColorStop(0,Pn(m,1.35)),d.addColorStop(.55,m),d.addColorStop(1,Pn(m,.7)),s.a.fillStyle=d,s.a.fillRect(h,u,f,l),s.gloss(h,u,f,l,r.glassGloss??225);let p=r.kind??"home",x=r.curtains!==!1&&a.chance(r.curtainChance??.5);if(x){let v=a.pick(["#d8cdb8","#c9b9a0","#e8e0d0","#b8c4cc","#d9c2b0"]),y=f*a.range(.2,.5);s.a.globalAlpha=.55,s.rect(h,u,y,l,v),a.chance(.5)&&s.rect(h+f-y*.8,u,y*.8,l,v),s.a.globalAlpha=1}else if(r.blinds||a.chance(.2)){s.a.globalAlpha=.35;for(let v=u;v<u+l*a.range(.3,1);v+=3)s.rect(h,v,f,1.5,"#dfe3e6");s.a.globalAlpha=1}r.mullion!==!1&&f>18&&s.rect(t+n/2-1,e,2,i,o,120);let g=a.next(),_=C0(a,p);s.light(h,u,f,l,_,g),x&&a.chance(.6)&&(s.e.globalAlpha=.45,s.e.fillStyle="#000",s.e.fillRect(h,u,f*.3,l),s.e.globalAlpha=1),r.mullion!==!1&&f>18&&(s.e.fillStyle="#000",s.e.fillRect(t+n/2-1,e,2,i))}function Zi(s,t){let e=s.rng,n=t.bays,i=t.floors,r=D/n,a=D/i;if(s.rect(0,0,D,D,t.bg,t.bgGloss??20),t.tiles){s.a.globalAlpha=.12;for(let o=0;o<D;o+=t.tiles)s.rect(0,o,D,1,"#000");for(let o=0;o<D;o+=t.tiles){let c=o/t.tiles%2?t.tiles:0;for(let h=c;h<D;h+=t.tiles*2)s.rect(h,o,1,t.tiles,"#000")}s.a.globalAlpha=1}s.noise(t.noise??14,.6,2);for(let o=0;o<i;o++){t.slab&&s.rect(0,o*a+a-t.slab,D,t.slab,t.slabCol??Pn(t.bg,.85),30);for(let c=0;c<n;c++){let h=r*(t.winW??.6),u=a*(t.winH??.55),f=c*r+(r-h)/2+(t.winOffX??0)*r,l=o*a+(a-u)*(t.winY??.35);t.skip&&e.chance(t.skip)||(Ar(s,f,l,h,u,t.win||{}),t.sill&&s.rect(f-2,l+u,h+4,4,Pn(t.bg,1.1),30))}}s.streaks(t.streaks??50,t.streakA??.07)}function uc(s,t){let e=s.rng;s.meta&&(s.meta.curtain={bays:t.bays,floors:t.floors,sub:!!t.subMullion});let n=t.bays,i=t.floors,r=D/n,a=D/i;for(let o=0;o<i;o++)for(let c=0;c<n;c++){let h=c*r,u=o*a,f=s.a.createLinearGradient(h,u,h+r*.4,u+a),l=t.glass,d=e.range(.9,1.12);f.addColorStop(0,Pn(l,1.3*d)),f.addColorStop(1,Pn(l,.8*d)),s.a.fillStyle=f,s.a.fillRect(h,u,r,a),s.gloss(h,u,r,a,235);let m=e.next(),p=C0(e,"office");s.light(h,u+a*.12,r,a*.7,p,m),s.e.globalAlpha=.5,s.e.fillStyle="#ffffff",s.e.fillRect(h,u+a*.12,r,3),s.e.globalAlpha=1,s.rect(h,u+a*.82,r,a*.18,t.spandrel,140),s.light(h,u+a*.82,r,a*.18,"#000",1)}for(let o=0;o<=n;o++)s.rect(o*r-2,0,4,D,t.mullion,160),s.e.fillStyle="#000",s.e.fillRect(o*r-2,0,4,D),t.subMullion&&(s.rect(o*r+r/2-1,0,2,D,t.mullion,160),s.e.fillRect(o*r+r/2-1,0,2,D))}function gs(s,t,e={}){let n=s.rng;s.rect(0,0,D,D,t,e.gloss??15);let i=e.speck??4e3;for(let r=0;r<i;r++){let a=n.range(e.lo??.75,e.hi??1.25);s.a.fillStyle=Pn(t,a);let o=n.range(1,e.size??3);s.a.fillRect(n.next()*D,n.next()*D,o,o)}}Mt("WHITE",{tile:4},s=>{s.rect(0,0,D,D,"#ffffff",20)});Mt("WHITE_GLOSS",{tile:4},s=>{s.rect(0,0,D,D,"#ffffff",170)});Mt("PAINT",{tile:4},s=>{s.rect(0,0,D,D,"#f2f2f2",60),s.noise(10,.4,2),s.streaks(20,.05)});Mt("ASPHALT",{tile:8},s=>{let t=s.rng;gs(s,"#4a4b4f",{speck:9e3,lo:.7,hi:1.35,size:2.5,gloss:25});for(let e=0;e<5;e++)s.a.globalAlpha=t.range(.15,.35),s.rect(t.next()*D,t.next()*D,t.range(40,160),t.range(30,120),t.chance(.5)?"#3a3b3e":"#56575b");s.a.globalAlpha=.5,s.a.strokeStyle="#2a2b2d",s.a.lineWidth=1.2;for(let e=0;e<10;e++){s.a.beginPath();let n=t.next()*D,i=t.next()*D;s.a.moveTo(n,i);for(let r=0;r<8;r++)n+=t.range(-25,25),i+=t.range(-25,25),s.a.lineTo(n,i);s.a.stroke()}s.a.globalAlpha=1});Mt("ASPHALT_LIGHT",{tile:8},s=>{gs(s,"#606166",{speck:8e3,lo:.75,hi:1.3,size:2.5,gloss:20})});Mt("SIDEWALK",{tile:3},s=>{let t=s.rng,e=6,n=D/e;for(let i=0;i<e;i++)for(let r=0;r<e*2;r++){let a=t.pick(["#a8a6a0","#b2b0aa","#9e9c97","#aeaaa2"]);s.rect(r*n/2*1+i%2*n/4,i*n,n/2-3,n-3,a,35)}s.a.globalAlpha=.35;for(let i=0;i<e;i++)s.rect(0,i*n-3,D,3,"#6f6e6a");s.a.globalAlpha=1,s.noise(14,.6,2)});Mt("SIDEWALK_RED",{tile:2.4},s=>{let t=s.rng,e=8,n=D/e;for(let i=0;i<e;i++)for(let r=0;r<e/2;r++){let a=t.pick(["#9b6a5a","#8d5f52","#a77565","#94675b","#b08a78"]);s.rect(r*n*2+i%2*n,i*n,n*2-3,n-3,a,30)}s.noise(12,.6,2)});Mt("TACTILE",{tile:.6},s=>{s.rect(0,0,D,D,"#d9b228",60),s.a.fillStyle="#e8c33a";for(let t=0;t<4;t++)for(let e=0;e<4;e++)s.a.beginPath(),s.a.arc(64+e*128,64+t*128,34,0,Math.PI*2),s.a.fill();s.a.strokeStyle="#a8861c",s.a.lineWidth=6,s.a.strokeRect(0,0,D,D)});Mt("CONCRETE",{tile:4},s=>{gs(s,"#a3a19b",{speck:6e3,lo:.85,hi:1.12,size:3,gloss:20}),s.streaks(30,.05)});Mt("CONCRETE_DARK",{tile:4},s=>{gs(s,"#77756f",{speck:6e3,lo:.85,hi:1.12,size:3}),s.streaks(40,.08)});Mt("GRASS",{tile:4},s=>{let t=s.rng;s.rect(0,0,D,D,"#4f6b34",10);for(let e=0;e<14e3;e++)s.a.fillStyle=t.pick(["#5b7a3a","#46602e","#6a8a45","#3f5729","#738f4a"]),s.a.fillRect(t.next()*D,t.next()*D,1.5,t.range(2,6))});Mt("GRAVEL",{tile:3},s=>{let t=s.rng;s.rect(0,0,D,D,"#b9b4a8",15);for(let e=0;e<12e3;e++){s.a.fillStyle=t.pick(["#cfcabe","#a8a296","#bdb8ad","#9a958a","#e0dbcf"]);let n=t.range(1.5,4);s.a.fillRect(t.next()*D,t.next()*D,n,n*.8)}});Mt("DIRT",{tile:4},s=>{gs(s,"#7d6a52",{speck:8e3,lo:.8,hi:1.2,size:3})});Mt("STONE_PATH",{tile:3},s=>{let t=s.rng;s.rect(0,0,D,D,"#6c6a64",10);for(let e=0;e<4;e++)for(let n=0;n<3;n++)s.rect(n*171+e%2*85+4,e*128+4,163,120,t.pick(["#a29d93","#9a958b","#aca79c","#8f8a80"]),40);s.noise(16,.7,2)});Mt("PLAZA",{tile:4},s=>{let t=s.rng;for(let e=0;e<4;e++)for(let n=0;n<4;n++)s.rect(n*128,e*128,126,126,t.pick(["#c9c3b7","#beb8ac","#d2ccc0","#b8b2a6"]),70);s.noise(10,.5,2)});Mt("WOOD",{tile:2},s=>{let t=s.rng;for(let e=0;e<8;e++){let n=t.pick(["#7a5534","#6e4b2e","#85603c","#73502f"]);s.rect(0,e*64,D,62,n,30);for(let i=0;i<30;i++)s.a.globalAlpha=.2,s.rect(t.next()*D,e*64+t.next()*60,t.range(20,120),1,"#3d2a18");s.a.globalAlpha=1}});Mt("METAL",{tile:2},s=>{gs(s,"#8d9196",{speck:3e3,lo:.9,hi:1.1,size:2,gloss:150})});Mt("GRATING",{tile:1},s=>{s.rect(0,0,D,D,"#2a2b2d",60);for(let t=0;t<D;t+=16)s.rect(t,0,6,D,"#77797d",140);for(let t=0;t<D;t+=64)s.rect(0,t,D,6,"#77797d",140)});Mt("CORRUGATED",{tile:3},s=>{for(let t=0;t<D;t+=16){let e=s.a.createLinearGradient(t,0,t+16,0);e.addColorStop(0,"#8e959a"),e.addColorStop(.5,"#b6bdc2"),e.addColorStop(1,"#7c8388"),s.a.fillStyle=e,s.a.fillRect(t,0,16,D)}s.gloss(0,0,D,D,90),s.streaks(60,.12,"90,60,40")});Mt("BLOCKWALL",{tile:1.6},s=>{let t=s.rng;s.rect(0,0,D,D,"#8c8a84",10);let e=D/4,n=D/2;for(let i=0;i<4;i++)for(let r=-1;r<3;r++)s.rect(r*n+i%2*n/2+3,i*e+3,n-6,e-6,t.pick(["#a9a69f","#a19e97","#b0ada6"]),20);s.noise(16,.7,2),s.streaks(30,.1)});Mt("BRICK",{tile:2},s=>{let t=s.rng;s.rect(0,0,D,D,"#d8d0c4",10);let e=D/16,n=D/6;for(let i=0;i<16;i++)for(let r=-1;r<7;r++)s.rect(r*n+i%2*n/2+2,i*e+2,n-4,e-4,t.pick(["#8e4a36","#9b5440","#83432f","#a35e48"]),25);s.noise(12,.5,2)});Mt("ROOF_CONCRETE",{tile:6},s=>{gs(s,"#8f8e8a",{speck:7e3,lo:.85,hi:1.12,size:3});let t=s.rng;for(let e=0;e<8;e++)s.a.globalAlpha=.12,s.rect(t.next()*D,t.next()*D,t.range(60,200),t.range(60,200),"#4c4a46");s.a.globalAlpha=.3;for(let e=0;e<D;e+=128)s.rect(e,0,2,D,"#5b5a56"),s.rect(0,e,D,2,"#5b5a56");s.a.globalAlpha=1});function dc(s,t){let e=s.rng;s.rect(0,0,D,D,Pn(t,.6),80);let n=12,i=10,r=D/n,a=D/i;for(let o=0;o<n;o++){for(let c=0;c<i;c++){let h=s.a.createLinearGradient(c*a,0,c*a+a,0),u=e.range(.92,1.08);h.addColorStop(0,Pn(t,.7*u)),h.addColorStop(.45,Pn(t,1.15*u)),h.addColorStop(1,Pn(t,.75*u)),s.a.fillStyle=h,s.a.fillRect(c*a,o*r,a,r-3)}s.rect(0,o*r+r-4,D,4,Pn(t,.45))}s.gloss(0,0,D,D,110)}Mt("ROOF_TILE_GREY",{tile:3},s=>dc(s,"#5c6066"));Mt("ROOF_TILE_BLUE",{tile:3},s=>dc(s,"#3f5368"));Mt("ROOF_TILE_BROWN",{tile:3},s=>dc(s,"#6e4e3e"));Mt("ROOF_TILE_GREEN",{tile:3},s=>dc(s,"#4f7766"));Mt("ROOF_METAL",{tile:3},s=>{for(let t=0;t<D;t+=32)s.rect(t,0,28,D,"#7d8a8f",120),s.rect(t+28,0,4,D,"#5a6569",120);s.streaks(40,.08,"80,50,30")});Mt("RAIL_TRACK",{tile:4},s=>{gs(s,"#6d6a64",{speck:12e3,lo:.6,hi:1.4,size:4});for(let t=0;t<D;t+=64)s.rect(40,t,D-80,22,"#5a4b3c",10)});Mt("BARK",{tile:1},s=>{let t=s.rng;s.rect(0,0,D,D,"#4b3a2c",10);for(let e=0;e<300;e++)s.a.globalAlpha=.4,s.rect(t.next()*D,t.next()*D,t.range(2,6),t.range(30,120),t.pick(["#2f241b","#5e4a39"]));s.a.globalAlpha=1});Mt("FOLIAGE",{tile:2},s=>{let t=s.rng;s.rect(0,0,D,D,"#9a9a9a",30);for(let e=0;e<2600;e++){let n=t.range(.55,1.25);s.a.fillStyle=Pn("#c8c8c8",n),s.a.beginPath(),s.a.ellipse(t.next()*D,t.next()*D,t.range(4,11),t.range(3,7),t.next()*3,0,Math.PI*2),s.a.fill()}});Mt("BLOSSOM",{tile:2},s=>{let t=s.rng;s.rect(0,0,D,D,"#e9b8c8",20);for(let e=0;e<4e3;e++)s.a.fillStyle=t.pick(["#f7d6e0","#f2c4d2","#fbe6ec","#e4a7ba","#ffffff","#d993a8"]),s.a.beginPath(),s.a.arc(t.next()*D,t.next()*D,t.range(2,6),0,Math.PI*2),s.a.fill()});Mt("WATER_DARK",{tile:4},s=>{s.rect(0,0,D,D,"#2b3b44",240)});Mt("SHOJI",{tile:1.8},s=>{s.rect(0,0,D,D,"#efe8d8",10),s.light(0,0,D,D,"#ffd9a0",.3);for(let t=0;t<=4;t++)s.rect(t*128-6,0,12,D,"#5a3d22"),s.e.fillStyle="#000",s.e.fillRect(t*128-6,0,12,D);for(let t=0;t<=6;t++)s.rect(0,t*85-4,D,8,"#5a3d22"),s.e.fillStyle="#000",s.e.fillRect(0,t*85-4,D,8)});Mt("F_GLASS_BLUE",{bays:4,floors:4},s=>uc(s,{bays:4,floors:4,glass:"#46647e",spandrel:"#2c3a46",mullion:"#9aa6b0",subMullion:!0}));Mt("F_GLASS_TEAL",{bays:4,floors:4},s=>uc(s,{bays:4,floors:4,glass:"#3f6d6c",spandrel:"#24403f",mullion:"#c9d0d3"}));Mt("F_GLASS_DARK",{bays:4,floors:4},s=>uc(s,{bays:4,floors:4,glass:"#2f3540",spandrel:"#1b1f26",mullion:"#585f68",subMullion:!0}));Mt("F_GLASS_SILVER",{bays:4,floors:4},s=>uc(s,{bays:4,floors:4,glass:"#7d8a96",spandrel:"#aab3bb",mullion:"#d7dde2"}));Mt("F_OFFICE_PUNCH",{bays:4,floors:4},s=>Zi(s,{bays:4,floors:4,bg:"#c9bfae",winW:.62,winH:.5,slab:6,win:{kind:"office",frame:"#8f959a",glass:"#43586a",blinds:!0},sill:!0}));Mt("F_OFFICE_RIBBON",{bays:2,floors:4,lgrid:[8,4]},s=>{let t=s.rng;s.rect(0,0,D,D,"#e4e2dc",30),s.noise(10,.5,2),s.meta&&(s.meta.ribbons=[0,1,2,3].map(e=>({v0:1-(e*128+104)/D,v1:1-(e*128+34)/D})));for(let e=0;e<4;e++){let n=e*128+34,i=70,r=s.a.createLinearGradient(0,n,0,n+i);r.addColorStop(0,"#5f7a90"),r.addColorStop(1,"#2e3e4c"),s.a.fillStyle=r,s.a.fillRect(0,n,D,i),s.gloss(0,n,D,i,230);for(let a=0;a<D;a+=64)s.light(a,n,64,i,C0(t,"office"),t.next()),s.rect(a,n,3,i,"#c9ced2",150),s.e.fillStyle="#000",s.e.fillRect(a,n,3,i)}s.streaks(40,.06)});Mt("F_OFFICE_GRID",{bays:4,floors:4},s=>Zi(s,{bays:4,floors:4,bg:"#8e9296",winW:.78,winH:.66,winY:.4,slab:10,slabCol:"#a9adb1",win:{kind:"office",frame:"#5d6267",glass:"#3a4b59",blinds:!0,frameW:4}}));Mt("F_TILE_BROWN",{bays:4,floors:4},s=>Zi(s,{bays:4,floors:4,bg:"#8a6450",tiles:8,winW:.5,winH:.5,sill:!0,win:{kind:"home",frame:"#c2c4c6"},streaks:60,streakA:.1}));Mt("F_TILE_BEIGE",{bays:4,floors:4},s=>Zi(s,{bays:4,floors:4,bg:"#cdb99a",tiles:8,winW:.55,winH:.5,sill:!0,win:{kind:"office",frame:"#9ea3a8",blinds:!0}}));Mt("F_TILE_WHITE",{bays:4,floors:4},s=>Zi(s,{bays:4,floors:4,bg:"#e2ddd3",tiles:8,winW:.6,winH:.52,win:{kind:"office",frame:"#a6abb0"},streakA:.1}));Mt("F_TILE_GREY",{bays:4,floors:4},s=>Zi(s,{bays:4,floors:4,bg:"#9a9893",tiles:8,winW:.55,winH:.48,win:{kind:"home",frame:"#c4c6c8"},streakA:.12}));Mt("F_TILE_PINK",{bays:4,floors:4},s=>Zi(s,{bays:4,floors:4,bg:"#d4b1a6",tiles:8,winW:.5,winH:.5,sill:!0,win:{kind:"home"}}));Mt("F_PANEL_GREEN",{bays:4,floors:4},s=>Zi(s,{bays:4,floors:4,bg:"#8fa39a",winW:.66,winH:.55,slab:8,slabCol:"#e0e2dc",win:{kind:"office",frame:"#e0e2e4"}}));Mt("F_COMMERCIAL",{bays:2,floors:4},s=>{let t=s.rng;s.rect(0,0,D,D,t.pick(["#d9d4ca","#c8ccce","#e0d8c8"]),25),s.noise(12,.5,2);for(let e=0;e<4;e++){for(let n=0;n<2;n++){let i=n*256+18,r=e*128+26;if(Ar(s,i,r,220,84,{kind:t.chance(.5)?"shop":"office",frame:"#9aa0a5",curtainChance:.2,blinds:t.chance(.4)}),t.chance(.6)){let c=t.pick(["#d6332e","#e8a33a","#2e6fd6","#1f9a5b","#ffffff","#f2e33a"]);s.rect(i+10,r+8,t.range(60,180),18,c,60),s.light(i+10,r+8,120,18,c,t.next()*.5)}}s.rect(0,e*128+120,D,8,"#a8a49c",30)}s.streaks(40,.08)});Mt("F_KARAOKE",{bays:3,floors:4},s=>{let t=s.rng;s.rect(0,0,D,D,"#3a3446",40);for(let e=0;e<4;e++)for(let n=0;n<3;n++){let i=n*170+20,r=e*128+24,a=130,o=80;s.wins.push([i,r,a,o,"karaoke"]);let c=t.pick(["#ff4fa3","#7a5cff","#2ad1ff","#ffcc33","#ff6040"]);s.rect(i,r,a,o,Pn(c,.45),200),s.light(i,r,a,o,c,t.next()*.7),s.rect(i,r+o,a,4,"#888",100)}s.streaks(20,.05)});Mt("F_APT_BALCONY",{bays:2,floors:4},s=>{let t=s.rng;s.rect(0,0,D,D,t.pick(["#e6e1d6","#d9d5cc","#efe9de"]),20),s.noise(10,.4,2);for(let e=0;e<4;e++)for(let n=0;n<2;n++){let i=n*256+30,r=e*128+18;Ar(s,i,r,196,100,{kind:"home",frame:"#b9bcbf",curtainChance:.85,glass:"#495a66"}),s.rect(n*256,e*128,6,128,"#c8c3b8",10)}});Mt("F_APT_CORRIDOR",{bays:2,floors:4},s=>{let t=s.rng,e=t.pick(["#d8d3c8","#cfd2d0","#e3ddd0"]);s.rect(0,0,D,D,e,15),s.noise(10,.4,2);for(let n=0;n<4;n++)for(let i=0;i<2;i++){let r=i*256,a=n*128,o=t.pick(["#7a5a40","#5d6d7a","#8a8f94","#6b4a3a","#a7a196"]);s.rect(r+30,a+22,62,106,o,60),s.rect(r+80,a+70,6,10,"#d8d8d8",160),s.rect(r+32,a+24,58,2,Pn(o,1.3)),s.rect(r+120,a+40,90,46,"#9fb0ba",160),s.rect(r+120,a+40,90,46,"rgba(255,255,255,0.25)"),s.light(r+122,a+42,86,42,t.pick(fc),t.next());for(let c=0;c<5;c++)s.rect(r+120,a+44+c*9,90,2,"#7d8a90");s.rect(r+225,a+50,22,30,"#b8b6ae",40),s.rect(r+50,a+10,20,8,"#fff6dd",100),s.light(r+50,a+10,20,8,"#fff2cc",.02)}});Mt("F_APT_PLAIN",{bays:3,floors:4},s=>Zi(s,{bays:3,floors:4,bg:"#dcd6ca",winW:.32,winH:.35,skip:.35,win:{kind:"home",frame:"#bbbec1",glass:"#7e909a"},streakA:.09}));Mt("F_HOUSE_WHITE",{bays:2,floors:2},s=>{let t=s.rng;s.rect(0,0,D,D,t.pick(["#ebe6dc","#e4e0d6","#f0ece2"]),20);for(let e=0;e<D;e+=16)s.rect(0,e,D,2,"rgba(0,0,0,0.06)");s.noise(8,.4,2);for(let e=0;e<2;e++)for(let n=0;n<2;n++){if(t.chance(.25))continue;let i=t.range(90,150),r=t.range(80,140);Ar(s,n*256+(256-i)/2,e*256+60,i,r,{kind:"home",frame:"#c0c3c6",curtainChance:.8})}s.streaks(20,.05)});Mt("F_HOUSE_BEIGE",{bays:2,floors:2},s=>{let t=s.rng;s.rect(0,0,D,D,t.pick(["#cbb999","#d4c3a3","#bfae90"]),15),s.noise(16,.6,2);for(let e=0;e<2;e++)for(let n=0;n<2;n++){if(t.chance(.25))continue;let i=t.range(90,150),r=t.range(80,130);Ar(s,n*256+(256-i)/2,e*256+60,i,r,{kind:"home",frame:"#8c7a62",curtainChance:.8})}s.streaks(30,.07)});Mt("F_HOUSE_DARK",{bays:2,floors:2},s=>{let t=s.rng;s.rect(0,0,D,D,"#5c5f63",15);for(let e=0;e<D;e+=12)s.rect(e,0,2,D,"rgba(0,0,0,0.25)");for(let e=0;e<2;e++)for(let n=0;n<2;n++)t.chance(.3)||Ar(s,n*256+60,e*256+70,130,110,{kind:"home",frame:"#2c2e30",curtainChance:.8})});Mt("F_WOOD_MACHIYA",{bays:2,floors:2},s=>{let t=s.rng;s.rect(0,0,D,D,"#4a3424",15);for(let e=0;e<D;e+=10)s.rect(e,0,2,D,"rgba(0,0,0,0.25)");for(let e=0;e<2;e++)for(let n=0;n<2;n++){let i=n*256+34,r=e*256+50,a=188,o=150;s.rect(i,r,a,o,"#efe2c4",10),s.light(i,r,a,o,"#ffc884",t.next()*.8);for(let c=0;c<a;c+=14)s.rect(i+c,r,6,o,"#3a2818"),s.e.fillStyle="#000",s.e.fillRect(i+c,r,6,o)}});Mt("F_BLANK",{bays:1,floors:1,tile:6},s=>{let t=s.rng;s.rect(0,0,D,D,t.pick(["#bdb8ae","#c9c4ba","#a9a59c"]),15),s.noise(14,.6,3),s.a.globalAlpha=.2;for(let e=0;e<D;e+=128)s.rect(0,e,D,2,"#5a5852");for(let e=0;e<D;e+=170)s.rect(e,0,2,D,"#5a5852");s.a.globalAlpha=1,s.streaks(70,.12)});Mt("F_BLANK_DARK",{bays:1,floors:1,tile:6},s=>{s.rect(0,0,D,D,"#6d6a66",15),s.noise(14,.6,3),s.streaks(60,.12)});Mt("G_SHOP",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,D,D,"#2a2a2c",40);for(let e=0;e<2;e++){let n=e*256+10,i=70,r=236,a=400;s.rect(n,i,r,a,"#d9d4c8",200);for(let o=0;o<4;o++){s.rect(n+10,i+60+o*80,r-20,8,"#8a8a8a");for(let c=0;c<14;c++)s.rect(n+14+c*15,i+34+o*80,11,26,t.pick(["#d84a3a","#3a7ad8","#f0c83a","#5ab84a","#ffffff","#e87ab8","#333"]))}s.light(n,i,r,a,"#fff4e4",0),s.e.globalAlpha=.4,s.e.fillStyle="#000";for(let o=0;o<4;o++)s.e.fillRect(n+14,i+34+o*80,r-28,26);s.e.globalAlpha=1,s.rect(n,i,r,6,"#888",150),s.rect(n+r/2-2,i,4,a,"#777",150)}s.rect(0,0,D,64,"#3c3c40",40)});Mt("G_RESTAURANT",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,D,D,"#3b2a1e",30);for(let e=0;e<2;e++){let n=e*256+16,i=90,r=224,a=380;s.rect(n,i,r,a,"#c08850",180);for(let o=0;o<3;o++)s.rect(n+20+o*70,i+250,50,12,"#5a3a22");for(let o=0;o<4;o++)s.a.fillStyle="rgba(40,25,15,0.6)",s.a.beginPath(),s.a.arc(n+30+o*55,i+210,14,0,7),s.a.fill(),s.a.fillRect(n+18+o*55,i+222,24,40);s.light(n,i,r,a,"#ffb866",0),s.rect(n,i,r,8,"#2a1a10");for(let o=0;o<r;o+=32)s.rect(n+o,i,4,a,"#2a1a10")}s.rect(0,0,D,70,"#6a1c1c",40)});Mt("G_SHUTTER",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,D,D,"#5d5f62",40);for(let e=0;e<2;e++){let n=e*256+12,i=232;for(let r=60;r<D;r+=10)s.rect(n,r,i,8,t.chance(.02)?"#7d7f82":"#a3a6a9",120),s.rect(n,r+8,i,2,"#6c6e70",50);s.streaks(8,.08)}});Mt("G_KONBINI",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,D,D,"#e8e8e8",60);for(let e=0;e<2;e++){let n=e*256+6,i=40,r=244,a=430;s.rect(n,i,r,a,"#f4f6f8",210);for(let o=0;o<5;o++){for(let c=0;c<18;c++)s.rect(n+8+c*13,i+120+o*56,10,22,t.pick(["#ff5a4a","#3a8ae8","#ffd84a","#6ac85a","#ffffff","#ff9ad0","#8a5a3a"]));s.rect(n+6,i+144+o*56,r-12,6,"#b0b4b8")}s.light(n,i,r,a,"#ffffff",0),s.rect(n+r/2-2,i,4,a,"#c8ccd0",150)}});Mt("G_LOBBY",{bays:2,floors:1},s=>{s.rect(0,0,D,D,"#2f3338",80);for(let t=0;t<4;t++){let e=t*128+6,n=30,i=116,r=470;s.rect(e,n,i,r,"#6a7a86",230),s.light(e,n+200,i,r-200,"#ffe8c4",0),s.light(e,n,i,200,"#7a6a52",0)}});Mt("G_WOODSHOP",{bays:2,floors:1},s=>{let t=s.rng;s.rect(0,0,D,D,"#4a3220",20);for(let e=0;e<2;e++){let n=e*256+20,i=110,r=216,a=400;s.rect(n,i,r,a,"#f1e3c2",30),s.light(n,i,r,a,"#ffbe70",t.next()*.3);for(let c=0;c<=r;c+=54)s.rect(n+c-4,i,8,a,"#3a2616"),s.e.fillStyle="#000",s.e.fillRect(n+c-4,i,8,a);let o=t.pick(["#1f2f5a","#7a1f1f","#2c2c2c","#5a3a1a"]);s.rect(n,i,r,120,o,10),s.e.fillStyle="#000",s.e.fillRect(n,i,r,120);for(let c=1;c<4;c++)s.rect(n+r*c/4-2,i+30,4,90,"#000")}});Mt("G_GARAGE",{bays:1,floors:1},s=>{s.rect(0,0,D,D,"#3a3a3c",20);for(let t=40;t<D;t+=24)s.rect(20,t,D-40,20,"#9da0a3",100)});Mt("G_APT_ENTRANCE",{bays:2,floors:1},s=>{s.rect(0,0,D,D,"#cfc8bb",20),s.rect(150,90,212,420,"#55626c",220),s.light(150,90,212,420,"#ffeccc",0),s.rect(254,90,4,420,"#999",150);for(let t=0;t<6;t++)s.rect(30+t%2*50,160+Math.floor(t/2)*50,44,40,"#a8aaa8",80)});Mt("PANEL_GRID",{tile:1},s=>{s.rect(0,0,D,D,"#e2e6e6",70),s.noise(8,.4,2),s.rect(0,0,D,10,"#9aa2a4",60),s.rect(0,0,10,D,"#9aa2a4",60),s.a.globalAlpha=.35,s.rect(D/2-3,0,6,D,"#b8bebf"),s.rect(0,D/2-3,D,6,"#b8bebf"),s.a.globalAlpha=1;for(let t=0;t<8;t++)for(let e=0;e<8;e++)(t===0||e===0)&&s.rect(t*64+2,e*64+2,5,5,"#6a7072",150);s.streaks(10,.06)});Mt("SOLAR",{tile:1},s=>{s.rect(0,0,D,D,"#1b2948",215);for(let t=0;t<D;t+=64)s.rect(t,0,3,D,"#6f82a8",230),s.rect(0,t,D,3,"#6f82a8",230);s.rect(0,0,D,8,"#c8ccd0",160),s.rect(0,0,8,D,"#c8ccd0",160)});Mt("LOUVER",{tile:.5},s=>{for(let t=0;t<D;t+=32){let e=s.a.createLinearGradient(0,t,0,t+32);e.addColorStop(0,"#d8d8d2"),e.addColorStop(.6,"#a8a8a2"),e.addColorStop(1,"#4a4a48"),s.a.fillStyle=e,s.a.fillRect(0,t,D,32)}s.gloss(0,0,D,D,60)});Mt("DOOR_STEEL",{tile:1},s=>{s.rect(0,0,D,D,"#8a8f94",110),s.noise(10,.5,2),s.a.globalAlpha=.4,s.rect(20,20,D-40,D-40,"#9da2a6"),s.a.globalAlpha=1,s.rect(D-90,D/2-10,50,16,"#d8d8d8",200),s.streaks(20,.08,"90,60,40")});Mt("BRICK_RED",{tile:1.2},s=>{let t=s.rng;s.rect(0,0,D,D,"#8a8070",10);let e=32,n=96;for(let i=0;i<D;i+=e)for(let r=-n;r<D;r+=n){let a=i/e%2?n/2:0;s.rect(r+a+3,i+3,n-6,e-6,t.pick(["#8e4a36","#7a3e2e","#9a5640","#84462f","#a0604a"]),20)}s.noise(16,.6,2)});Mt("TILE_SMALL",{tile:.6},s=>{let t=s.rng;for(let e=0;e<D;e+=32)for(let n=0;n<D;n+=32)s.rect(n+2,e+2,28,28,t.pick(["#d8d4cc","#cfcac0","#e0dcd4","#c4c0b6"]),150);s.a.globalAlpha=.6;for(let e=0;e<D;e+=32)s.rect(0,e,D,2,"#7a7670");for(let e=0;e<D;e+=32)s.rect(e,0,2,D,"#7a7670");s.a.globalAlpha=1});Mt("CHAINLINK",{tile:1},s=>{s.rect(0,0,D,D,"#3a4038",30),s.a.strokeStyle="#b8bcb6",s.a.lineWidth=4;for(let t=-D;t<D*2;t+=40)s.a.beginPath(),s.a.moveTo(t,0),s.a.lineTo(t+D,D),s.a.stroke(),s.a.beginPath(),s.a.moveTo(t,D),s.a.lineTo(t+D,0),s.a.stroke();s.gloss(0,0,D,D,100)});Mt("NETTING",{tile:2},s=>{s.rect(0,0,D,D,"#4a6a8c",30),s.a.globalAlpha=.35;for(let t=0;t<D;t+=8)s.rect(t,0,2,D,"#1e2e40"),s.rect(0,t,D,2,"#1e2e40");s.a.globalAlpha=1,s.streaks(30,.12)});async function Md(s,t){let e=Er.length,n=new Uint8Array(D*D*4*e),i=new Uint8Array(He*He*4*e),r=new R0;for(let h=0;h<e;h++)r.reset(1e3+h*77),r.wins=[],r.meta=Nn[h],Er[h].draw(r),r.wins.length&&!Er[h].name.startsWith("G_")&&(Nn[h].wins=r.wins.map(([u,f,l,d,m])=>({u0:u/D,u1:(u+l)/D,v0:1-(f+d)/D,v1:1-f/D,kind:m}))),r.wins=null,r.meta=null,r.toLayers(n,i,h,Er[h].name.startsWith("G_")),t&&t((h+1)/e),h%4===3&&await new Promise(u=>setTimeout(u,0));let a=Math.min(8,s.capabilities.getMaxAnisotropy()),o=new ls(n,D,D,e);o.colorSpace=Ge,o.wrapS=o.wrapT=Is,o.generateMipmaps=!0,o.minFilter=Sn,o.magFilter=Xe,o.anisotropy=a,o.needsUpdate=!0;let c=new ls(i,He,He,e);return c.colorSpace=Ge,c.wrapS=c.wrapT=Is,c.generateMipmaps=!0,c.minFilter=Sn,c.magFilter=Xe,c.needsUpdate=!0,{albedo:o,emissive:c,count:e}}var le={x0:-1200,x1:1e3,z0:-1200,z1:1200,coastX:1e3,chunk:80},Hn={towers:{block:[90,150],lot:[34,60],street:"street",sidewalk:5,lamps:"modern",trees:.6,signs:.2,neon:.1},office:{block:[60,110],lot:[22,40],street:"street",sidewalk:4,lamps:"modern",trees:.5,signs:.35,neon:.2},neon:{block:[40,80],lot:[8,18],street:"street",sidewalk:3,lamps:"shop",trees:.15,signs:1,neon:1},entertainment:{block:[36,70],lot:[8,16],street:"lane",sidewalk:0,lamps:"shop",trees:.05,signs:1,neon:1},upscale:{block:[55,85],lot:[14,30],street:"street",sidewalk:5,lamps:"classic",trees:.8,signs:.5,neon:.5},mixed:{block:[45,85],lot:[9,20],street:"street",sidewalk:2.5,lamps:"modern",trees:.3,signs:.55,neon:.45},residential:{block:[38,75],lot:[8,16],street:"lane",sidewalk:0,lamps:"pole",trees:.35,signs:.12,neon:.08},oldtown:{block:[32,60],lot:[6,12],street:"lane",sidewalk:0,lamps:"lantern",trees:.3,signs:.6,neon:.25},harbor:{block:[80,140],lot:[30,60],street:"street",sidewalk:3,lamps:"modern",trees:.2,signs:.1,neon:.05},park:{block:[400,400],lot:[400,400],street:"lane",sidewalk:0,lamps:"classic",trees:1,signs:0,neon:0}},pc=[{id:"nishishinjuku",name:"Nishi-Shinjuku",jp:"\u897F\u65B0\u5BBF",type:"towers",x:-820,z:-470},{id:"shinjuku",name:"Shinjuku",jp:"\u65B0\u5BBF",type:"neon",x:-440,z:-430},{id:"kabukicho",name:"Kabukich\u014D",jp:"\u6B4C\u821E\u4F0E\u753A",type:"entertainment",x:-430,z:-730},{id:"ikebukuro",name:"Ikebukuro",jp:"\u6C60\u888B",type:"neon",x:-330,z:-1070},{id:"koenji",name:"K\u014Denji",jp:"\u9AD8\u5186\u5BFA",type:"residential",x:-1010,z:-930},{id:"nakano",name:"Nakano",jp:"\u4E2D\u91CE",type:"mixed",x:-1e3,z:-620},{id:"yoyogi",name:"Yoyogi Park",jp:"\u4EE3\u3005\u6728\u516C\u5712",type:"park",x:-1040,z:-60},{id:"harajuku",name:"Harajuku",jp:"\u539F\u5BBF",type:"mixed",x:-760,z:-150},{id:"shibuya",name:"Shibuya",jp:"\u6E0B\u8C37",type:"neon",x:-470,z:230},{id:"nakameguro",name:"Naka-Meguro",jp:"\u4E2D\u76EE\u9ED2",type:"residential",x:-640,z:760},{id:"setagaya",name:"Setagaya",jp:"\u4E16\u7530\u8C37",type:"residential",x:-1010,z:520},{id:"ebisu",name:"Ebisu",jp:"\u6075\u6BD4\u5BFF",type:"mixed",x:-260,z:640},{id:"meguro",name:"Meguro",jp:"\u76EE\u9ED2",type:"residential",x:-340,z:1040},{id:"roppongi",name:"Roppongi",jp:"\u516D\u672C\u6728",type:"office",x:60,z:290},{id:"akasaka",name:"Akasaka",jp:"\u8D64\u5742",type:"mixed",x:30,z:-180},{id:"kagurazaka",name:"Kagurazaka",jp:"\u795E\u697D\u5742",type:"oldtown",x:-90,z:-620},{id:"yanaka",name:"Yanaka",jp:"\u8C37\u4E2D",type:"residential",x:110,z:-980},{id:"akihabara",name:"Akihabara",jp:"\u79CB\u8449\u539F",type:"neon",x:420,z:-660},{id:"asakusa",name:"Asakusa",jp:"\u6D45\u8349",type:"oldtown",x:770,z:-930},{id:"marunouchi",name:"Marunouchi",jp:"\u4E38\u306E\u5185",type:"towers",x:430,z:-270},{id:"ginza",name:"Ginza",jp:"\u9280\u5EA7",type:"upscale",x:420,z:110},{id:"tsukiji",name:"Tsukiji",jp:"\u7BC9\u5730",type:"oldtown",x:780,z:230},{id:"shiba",name:"Shiba Park",jp:"\u829D\u516C\u5712",type:"park",x:400,z:645},{id:"shinagawa",name:"Shinagawa",jp:"\u54C1\u5DDD",type:"office",x:120,z:1020},{id:"harbor",name:"Tokyo Harbor",jp:"\u6771\u4EAC\u6E2F",type:"harbor",x:840,z:720},{id:"ningyocho",name:"Ningy\u014Dch\u014D",jp:"\u4EBA\u5F62\u753A",type:"residential",x:780,z:-420},{id:"hongo",name:"Hong\u014D",jp:"\u672C\u90F7",type:"residential",x:160,z:-720},{id:"azabu",name:"Azabu",jp:"\u9EBB\u5E03",type:"residential",x:-40,z:660},{id:"gotanda",name:"Gotanda",jp:"\u4E94\u53CD\u7530",type:"mixed",x:-620,z:1070},{id:"shimokita",name:"Shimokitazawa",jp:"\u4E0B\u5317\u6CA2",type:"mixed",x:-1e3,z:230}],Oa=[{id:"shinjuku",name:"Shinjuku",jp:"\u65B0\u5BBF",side:"w",at:-470},{id:"shibuya",name:"Shibuya",jp:"\u6E0B\u8C37",side:"w",at:115},{id:"ikebukuro",name:"Ikebukuro",jp:"\u6C60\u888B",side:"n",at:-340},{id:"akihabara",name:"Akihabara",jp:"\u79CB\u8449\u539F",side:"e",at:-650},{id:"tokyo",name:"Tokyo",jp:"\u6771\u4EAC",side:"e",at:-160},{id:"hamamatsucho",name:"Hamamatsuch\u014D",jp:"\u6D5C\u677E\u753A",side:"s",at:330},{id:"gotanda",name:"Ebisu",jp:"\u6075\u6BD4\u5BFF",side:"s",at:-300}],I0=["\u30AB\u30E9\u30AA\u30B1","\u5C45\u9152\u5C4B","\u30E9\u30FC\u30E1\u30F3","\u713C\u8089","\u5BFF\u53F8","\u85AC\u5C40","\u30C9\u30E9\u30C3\u30B0","\u6B6F\u79D1","\u7F8E\u5BB9\u5BA4","\u55AB\u8336","\u4E2D\u83EF\u6599\u7406","\u725B\u4E3C","\u3046\u3069\u3093","\u305D\u3070","\u713C\u9CE5","\u30DB\u30C6\u30EB","\u6F2B\u753B\u55AB\u8336","\u30B2\u30FC\u30E0","\u53E4\u7740","\u66F8\u5E97","\u9903\u5B50","\u5929\u3077\u3089","\u30AB\u30D5\u30A7","\u30D0\u30FC","\u30B9\u30CA\u30C3\u30AF","\u30DB\u30EB\u30E2\u30F3","\u97D3\u56FD\u6599\u7406","\u30CD\u30C3\u30C8\u30AB\u30D5\u30A7","\u92AD\u6E6F","\u5B9A\u98DF","\u4E32\u30AB\u30C4","\u304A\u597D\u307F\u713C","\u3082\u3093\u3058\u3083","\u305F\u3053\u713C","\u30AF\u30EA\u30CB\u30C3\u30AF","\u6574\u9AA8\u9662","\u82F1\u4F1A\u8A71","\u4E0D\u52D5\u7523","\u91D1\u5238","\u643A\u5E2F","\u514D\u7A0E","\u9152","\u9EBB\u96C0","\u30D3\u30EA\u30E4\u30FC\u30C9","\u5360\u3044","\u3084\u304D\u3068\u308A","\u304A\u3067\u3093","\u56DE\u8EE2\u5BFF\u53F8","\u7ACB\u3061\u98F2\u307F","\u30E9\u30A6\u30F3\u30B8","\u30C0\u30FC\u30C4","\u30AB\u30D7\u30BB\u30EB","\u5927\u8846\u9152\u5834","\u7D14\u55AB\u8336","\u6D0B\u98DF","\u3068\u3093\u304B\u3064","\u3057\u3083\u3076\u3057\u3083\u3076","\u9244\u677F\u713C","\u30AF\u30EC\u30FC\u30D7","\u96FB\u5668","\u30AB\u30E1\u30E9","\u6642\u8A08","\u773C\u93E1","\u30D1\u30F3","\u5F01\u5F53","\u713C\u8089\u30AE\u30E3\u30F3\u30B0","\u5927\u58F2\u51FA\u3057","\u5929\u4E3C","\u6D77\u9BAE"],mc=["\u30AB\u30E9\u30AA\u30B1","\u5C45\u9152\u5C4B","\u30DB\u30C6\u30EB","\u30B2\u30FC\u30E0","\u30D1\u30C1\u30F3\u30B3","\u30B9\u30CA\u30C3\u30AF","\u30D0\u30FC","\u30E9\u30A6\u30F3\u30B8","\u713C\u8089","\u9EBB\u96C0","\u30C0\u30FC\u30C4","\u30AB\u30D7\u30BB\u30EB","\u6F2B\u753B","24\u6642\u9593","\u30E9\u30FC\u30E1\u30F3","\u6B4C\u5E83\u5834","\u5927\u8846\u9152\u5834","\u30AF\u30E9\u30D6"],Ua=["HOTEL","KARAOKE","BAR","GAME","SALE","OPEN","24H","TAX FREE","CAFE","RAMEN","CLUB","LIVE","DARTS","SUSHI","BEER","IZAKAYA","PARKING","DRUG","NEW","LOUNGE"],gc=["\u5C45\u9152\u5C4B","\u30AB\u30E9\u30AA\u30B1","\u713C\u8089","\u30D0\u30FC","\u30B9\u30CA\u30C3\u30AF","\u6B6F\u79D1","\u6574\u4F53","\u30CD\u30A4\u30EB","\u7F8E\u5BB9\u5BA4","\u82F1\u4F1A\u8A71","\u5B66\u7FD2\u587E","\u9EBB\u96C0","\u30AB\u30D5\u30A7","\u4E2D\u83EF","\u5BFF\u53F8","\u5360\u3044","\u30A8\u30B9\u30C6","\u30DE\u30C3\u30B5\u30FC\u30B8","\u30AF\u30EA\u30CB\u30C3\u30AF","\u30C0\u30FC\u30C4"],ka=["\u65B0\u767A\u58F2","\u590F\u30D5\u30A7\u30B9","\u51AC\u306E\u65C5","\u5927\u7279\u4FA1","\u65B0\u4F5C\u6620\u753B","\u8FD1\u65E5\u516C\u958B","\u6771\u4EAC\u30E9\u30A4\u30D6","\u30DD\u30A4\u30F3\u30C810\u500D","\u672A\u6765\u3078","\u65B0\u611F\u899A","\u3046\u307E\u3044\uFF01","\u6E0B\u8C37\u9650\u5B9A","\u3064\u3044\u306B\u767B\u5834","\u8A71\u984C\u6CB8\u9A30","NEW SINGLE","LIVE TOUR","SUPER SALE","GAME ON","SUMMER","NEXT"],Ba=["KAZE","HIKARI","NOVA","SORA","MIRAI","RYU","Bloom","AQUA","ORBIT","TOKIO","YUME","KIRA","Lumen","NEKO","ZEPHYR"],P0=["\u9152","\u713C\u9CE5","\u304A\u3067\u3093","\u30E9\u30FC\u30E1\u30F3","\u796D","\u5C45\u9152\u5C4B","\u3084\u304D\u3068\u308A","\u4E32","\u98F2","\u5BFF\u53F8","\u5929","\u9152\u5834","\u8D64\u3061\u3087\u3046\u3061\u3093","\u3046\u307E\u3044"],L0=["\u8001\u8217","\u7518\u5473\u51E6","\u854E\u9EA6","\u4EBA\u5F62\u713C","\u714E\u9905","\u5449\u670D","\u548C\u83D3\u5B50","\u5929\u9EA9\u7F85","\u9C3B","\u8C46\u8150","\u8336\u5C4B","\u96F7\u304A\u3053\u3057","\u63D0\u706F","\u5203\u7269","\u6247\u5B50"],xc=[{name:"SUN MART",jp:"\u30B5\u30F3\u30DE\u30FC\u30C8",stripes:["#e8412c","#f7b52c","#e8412c"],bg:"#ffffff",text:"#e8412c"},{name:"LUCKY 24",jp:"\u30E9\u30C3\u30AD\u30FC",stripes:["#3156c8","#ffffff","#3156c8"],bg:"#3156c8",text:"#ffffff"},{name:"MIDORI",jp:"\u307F\u3069\u308A\u30DE\u30FC\u30C8",stripes:["#16a05a","#7fd0f0","#16a05a"],bg:"#ffffff",text:"#16a05a"}],bd=["\u5927\u548C\u5546\u4E8B","\u6771\u90FD\u96FB\u5DE5","\u65E5\u672C\u672A\u6765","\u662D\u548C\u751F\u547D","\u5149\u30DB\u30FC\u30EB\u30C7\u30A3\u30F3\u30B0\u30B9","\u65B0\u6771\u4EAC\u9280\u884C","SORA HD","\u5BCC\u58EB\u6280\u7814","\u6771\u90A6\u91CD\u5DE5","NOVA","\u5E1D\u90FD\u5EFA\u8A2D","\u685C\u4FE1\u8A17"];var Ha=4096,Ga=4096,Re='"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans CJK JP", "Noto Sans JP", "Meiryo", sans-serif',xs='"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", "Noto Serif JP", serif',xe='"Avenir Next Condensed", "Helvetica Neue", "Arial Narrow", Arial, sans-serif',_c=["#ff3b6b","#ff8a1f","#ffd21f","#3bff9a","#29d8ff","#4f7bff","#c44fff","#ff4fd8","#ffffff","#ff2a2a"],vc=["#ffffff","#fff6d0","#ffe14a","#d8262e","#1d4fbf","#0f8f4f","#1a1a1a","#f27a1a","#7a2ad8","#e8457a"],St={},hi={},z0=class{constructor(t,e){this.w=t,this.h=e,this.x=0,this.y=0,this.row=0}alloc(t,e){if(this.x+t>this.w&&(this.x=0,this.y+=this.row+2,this.row=0),this.y+e>this.h)return null;let n={x:this.x,y:this.y,w:t,h:e};return this.x+=t+2,this.row=Math.max(this.row,e),n}};function we(s,t,e){let n={u0:(t.x+.5)/Ha,v0:1-(t.y+t.h-.5)/Ga,u1:(t.x+t.w-.5)/Ha,v1:1-(t.y+.5)/Ga,aspect:t.w/t.h,kind:s};return(St[s]=St[s]||[]).push(n),e&&(hi[e]=n),n}function ci(s,t,e,n,i,r,a){let o=[...t],c=Math.min(i*1.08,r/o.length),h=Math.min(i,c/1.02);s.font=`bold ${h}px ${a}`,s.textAlign="center",s.textBaseline="middle";let u=c*o.length,f=n+(r-u)/2+c/2;for(let l of o)l==="\u30FC"||l==="\u301C"?(s.save(),s.translate(e,f),s.rotate(Math.PI/2),s.fillText(l,0,0),s.restore()):s.fillText(l,e,f),f+=c}function $t(s,t,e,n,i,r,a,o="bold"){s.font=`${o} ${i}px ${a}`,s.textAlign="center",s.textBaseline="middle";let c=s.measureText(t).width;c>r?(s.save(),s.translate(e,n),s.scale(r/c,1),s.fillText(t,0,0),s.restore()):s.fillText(t,e,n)}function Wa(s,t,e,n,i,r){s.beginPath(),s.moveTo(t+r,e),s.arcTo(t+n,e,t+n,e+i,r),s.arcTo(t+n,e+i,t,e+i,r),s.arcTo(t,e+i,t,e,r),s.arcTo(t,e,t+n,e,r),s.closePath()}async function Sd(s,t){let e=document.createElement("canvas");e.width=Ha,e.height=Ga;let n=e.getContext("2d");n.fillStyle="#000",n.fillRect(0,0,Ha,Ga);let i=new z0(Ha,Ga),r=new Lt(4242),a=.7,o=(f,l,d=a)=>{let m=i.alloc(Math.ceil(f*d),Math.ceil(l*d));if(!m)throw new Error("sign atlas full");return n.save(),n.translate(m.x,m.y),n.scale(d,d),m},c=async f=>{t&&t(f),await new Promise(l=>setTimeout(l,0))};for(let f=0;f<72;f++){let m=o(96,448),p=f%3,x=f%2?r.pick(mc):r.pick(I0);if(p===0){n.fillStyle="#0b0b10",n.fillRect(0,0,96,448);let g=r.pick(_c);n.strokeStyle=g,n.lineWidth=5,n.shadowColor=g,n.shadowBlur=14,Wa(n,8,8,80,432,10),n.stroke(),n.fillStyle=r.pick(_c),n.shadowColor=n.fillStyle,ci(n,x,96/2,20,70,408,Re)}else if(p===1){let g=r.pick(vc);n.fillStyle=g,n.fillRect(0,0,96,448),n.fillStyle=g==="#ffffff"||g==="#fff6d0"||g==="#ffe14a"?r.pick(["#d8262e","#1d4fbf","#111","#0f8f4f"]):"#ffffff",ci(n,x,96/2,14,74,420,Re),n.strokeStyle="rgba(0,0,0,0.35)",n.lineWidth=6,n.strokeRect(3,3,90,442)}else{let g=r.pick(_c),_=r.pick(vc),v=n.createLinearGradient(0,0,0,448);v.addColorStop(0,g),v.addColorStop(1,_),n.fillStyle=v,n.fillRect(0,0,96,448),n.fillStyle="#fff",n.strokeStyle="#000",n.lineWidth=3,ci(n,x,96/2,10,70,378,Re),n.fillStyle="#111",n.fillRect(0,392,96,56),n.fillStyle="#fff",$t(n,r.pick(Ua),96/2,420,26,86,xe)}n.restore(),we("vsign",m)}await c(.15);for(let f=0;f<90;f++){let m=o(384,96),p=r.pick(vc),x=!(p==="#ffffff"||p==="#fff6d0"||p==="#ffe14a");n.fillStyle=p,n.fillRect(0,0,384,96),r.chance(.3)&&(n.fillStyle=r.pick(_c),n.fillRect(0,82,384,14)),n.fillStyle=x?"#ffffff":r.pick(["#d8262e","#1d4fbf","#111","#0f8f4f","#e05a00"]);let g=r.pick(I0),_=r.chance(.4);$t(n,g,_?384*.42:384/2,96/2-(_?0:2),64,_?384*.7:354,Re),_&&(n.font=`bold 26px ${xe}`,$t(n,r.pick(Ua),384*.86,96/2,26,384*.24,xe)),n.restore(),we("hsign",m)}await c(.3);for(let f=0;f<40;f++){let m=o(128,448);n.fillStyle="#202024",n.fillRect(0,0,128,448);let p=7;for(let x=0;x<p;x++){let g=x*(448/p);n.fillStyle=r.pick(vc.concat(["#ffffff","#ffffff"])),n.fillRect(4,g+3,120,448/p-6);let _=n.fillStyle;n.fillStyle=["#ffffff","#fff6d0","#ffe14a"].includes(_)?"#111":"#fff",$t(n,`${p+1-x}F`,20,g+448/p/2,20,30,xe),$t(n,r.pick(gc),76,g+448/p/2,28,84,Re)}n.restore(),we("tenant",m)}for(let f=0;f<40;f++){let m=o(512,256),p=r.pick(["#ff3b6b","#2a6bff","#00b894","#ffb400","#8e44ff","#111","#e84118","#0fb9b1","#ffffff"]),x=r.pick(["#ffd32a","#ff9ff3","#48dbfb","#1e272e","#ffffff","#5f27cd","#ff6b6b"]),g=n.createLinearGradient(0,0,512,256);g.addColorStop(0,p),g.addColorStop(1,x),n.fillStyle=g,n.fillRect(0,0,512,256);for(let _=0;_<4;_++)n.globalAlpha=.25+r.next()*.3,n.fillStyle=r.pick(["#fff","#000","#ffd32a","#ff3b6b"]),n.beginPath(),n.arc(r.range(0,512),r.range(0,256),r.range(30,140),0,7),n.fill();if(n.globalAlpha=1,r.chance(.5)){n.fillStyle="rgba(20,20,30,0.85)";let _=r.range(512*.6,512*.85);n.beginPath(),n.arc(_,80,38,0,7),n.fill(),n.beginPath(),n.moveTo(_-70,256),n.quadraticCurveTo(_,90,_+70,256),n.fill()}n.fillStyle="#fff",n.shadowColor="rgba(0,0,0,0.5)",n.shadowBlur=8,$t(n,r.pick(ka),512*.36,256*.42,72,512*.62,Re),n.shadowBlur=0,n.fillStyle=r.pick(["#fff","#111","#ffd32a"]),$t(n,r.pick(Ba),512*.3,256*.78,40,512*.5,xe,"800"),n.restore(),we("billboard",m)}await c(.5);for(let f=0;f<24;f++){let m=o(192,160),x=f%4!==3?f%5===0?"#f0f0e8":"#e0261e":"#f5ecd0",g=n.createLinearGradient(0,0,0,160);g.addColorStop(0,"#1a1a1a"),g.addColorStop(.1,x),g.addColorStop(.9,x),g.addColorStop(1,"#1a1a1a"),n.fillStyle=g,n.fillRect(0,0,192,160),n.globalAlpha=.18,n.fillStyle="#000";for(let v=18;v<146;v+=9)n.fillRect(0,v,192,2);n.globalAlpha=1,n.fillStyle=x==="#e0261e"?"#111":"#c81e1e";let _=P0[f%P0.length];[..._].length<=2?(ci(n,_,192/4,20,58,120,xs),ci(n,_,576/4,20,58,120,xs)):ci(n,_,192/2,16,40,128,xs),n.restore(),we("lantern",m)}for(let f=0;f<4;f++){let m=o(128,128),p=n.createLinearGradient(0,0,0,128);p.addColorStop(0,"#7a2a40"),p.addColorStop(.15,"#ffc2d4"),p.addColorStop(.85,"#ffb0c8"),p.addColorStop(1,"#7a2a40"),n.fillStyle=p,n.fillRect(0,0,128,128),n.fillStyle="#d0406a";for(let x=0;x<5;x++)n.beginPath(),n.arc(20+x*22,64+Math.sin(x)*20,7,0,7),n.fill();n.restore(),we("bonbori",m)}for(let f=0;f<16;f++){let m=o(256,128),p=r.pick(["#1d2d5c","#7a1a1a","#202020","#5a3a12","#2c4a2a","#f0eadc"]);n.fillStyle=p,n.fillRect(0,0,256,128),n.fillStyle=p==="#f0eadc"?"#7a1a1a":"#f2ede0";let x=r.pick(["\u30E9\u30FC\u30E1\u30F3","\u3046\u3069\u3093","\u305D\u3070","\u5BFF\u53F8","\u5929\u3077\u3089","\u3084\u304D\u3068\u308A","\u304A\u3067\u3093","\u9152","\u7518\u5473","\u5B9A\u98DF","\u6E6F","\u5C45\u9152\u5C4B"]);$t(n,x,256/2,128*.55,56,226,xs),n.fillStyle="#000";for(let g=1;g<4;g++)n.fillRect(256*g/4-2,26,4,102);n.restore(),we("noren",m)}for(let f=0;f<24;f++){let m=o(64,256),p=r.pick(["#e8262e","#1d4fbf","#ffd21f","#0f8f4f","#ffffff","#f27a1a","#ff4fa3"]);n.fillStyle=p,n.fillRect(0,0,64,256),n.fillStyle=p==="#ffffff"||p==="#ffd21f"?"#d8262e":"#ffffff",ci(n,r.pick(["\u55B6\u696D\u4E2D","\u30E9\u30FC\u30E1\u30F3","\u5927\u7279\u4FA1","\u713C\u8089","\u65B0\u767A\u58F2","\u751F\u30D3\u30FC\u30EB","\u30E9\u30F3\u30C1","\u796D","\u30BB\u30FC\u30EB","\u305F\u3053\u713C"]),64/2,10,40,236,Re),n.restore(),we("nobori",m)}await c(.65);for(let f of xc){let m=o(768,96);n.fillStyle="#ffffff",n.fillRect(0,0,768,96);let p=96/6;f.stripes.forEach((x,g)=>{n.fillStyle=x,n.fillRect(0,96-p*(3-g),768,p)}),n.fillStyle=f.bg,n.fillRect(0,0,260,96-p*3),n.fillStyle=f.text,$t(n,f.name,130,(96-p*3)/2,40,240,xe,"900"),n.fillStyle="#333",$t(n,f.jp,500,(96-p*3)/2,34,400,Re),n.restore(),we("konbini",m,"konbini_"+f.name)}for(let f of Oa){let m=o(512,128);n.fillStyle="#f8f8f6",n.fillRect(0,0,512,128),n.fillStyle="#2e9a3a",n.fillRect(0,102,512,10),n.fillStyle="#111",$t(n,f.jp,512/2,46,64,452,Re),$t(n,f.name,512/2,98,26,452,xe,"600"),n.restore(),we("station",m,"station_"+f.id)}for(let f of Oa){let m=o(512,112);n.fillStyle="#163a24",n.fillRect(0,0,512,112),n.fillStyle="#3fbf5f",n.fillRect(0,0,18,112),n.fillStyle="#fff",$t(n,f.jp+"\u99C5",512/2+6,46,60,442,Re),$t(n,f.name.toUpperCase()+" STA.",512/2+6,92,22,442,xe,"700"),n.restore(),we("stationbig",m,"stationbig_"+f.id)}for(let f=0;f<8;f++){let m=o(128,256),p=r.pick(["#d8262e","#1d5fbf","#f2f2f2","#18a050","#202020","#f2a01a"]);n.fillStyle=p,n.fillRect(0,0,128,256),n.fillStyle="#eef6ff",n.fillRect(8,10,112,150);for(let x=0;x<4;x++)for(let g=0;g<7;g++)n.fillStyle=r.pick(["#d8262e","#2a6bff","#ffd21f","#00a86b","#8a5a2a","#ffffff","#ff7aa8","#202020"]),n.fillRect(12+g*15,18+x*36,11,24),n.fillStyle="#4a4a4a",n.fillRect(12+g*15,44+x*36,11,3);n.fillStyle="#222",n.fillRect(14,172,100,30),n.fillStyle="#ffcf3a",n.fillRect(88,178,16,18),n.fillStyle="#111",n.fillRect(18,214,92,32),n.restore(),we("vending",m)}let h=[f=>{f.fillStyle="#d0201e",f.beginPath(),f.moveTo(8,10),f.lineTo(120,10),f.lineTo(64,116),f.closePath(),f.fill(),f.fillStyle="#fff",f.font=`bold 26px ${Re}`,f.textAlign="center",f.fillText("\u6B62\u307E\u308C",64,48)},f=>{f.fillStyle="#d0201e",f.beginPath(),f.arc(64,64,58,0,7),f.fill(),f.fillStyle="#fff",f.fillRect(20,54,88,20)},f=>{f.fillStyle="#fff",f.beginPath(),f.arc(64,64,58,0,7),f.fill(),f.strokeStyle="#d0201e",f.lineWidth=12,f.stroke(),f.fillStyle="#1d3fbf",f.font=`bold 56px ${xe}`,f.textAlign="center",f.textBaseline="middle",f.fillText(r.pick(["30","40","50","20"]),64,66)},f=>{f.fillStyle="#1d4fbf",f.beginPath(),f.arc(64,64,58,0,7),f.fill(),f.fillStyle="#fff",f.beginPath(),f.moveTo(64,20),f.lineTo(92,60),f.lineTo(72,60),f.lineTo(72,106),f.lineTo(56,106),f.lineTo(56,60),f.lineTo(36,60),f.closePath(),f.fill()},f=>{f.fillStyle="#1d4fbf",f.fillRect(6,6,116,116),f.fillStyle="#fff",f.beginPath(),f.moveTo(20,110),f.lineTo(64,18),f.lineTo(108,110),f.closePath(),f.fill(),f.fillStyle="#1d4fbf",f.fillRect(40,70,48,10)},f=>{f.fillStyle="#ffd21f",f.beginPath(),f.moveTo(64,4),f.lineTo(124,64),f.lineTo(64,124),f.lineTo(4,64),f.closePath(),f.fill(),f.fillStyle="#111",f.font=`bold 40px ${xe}`,f.textAlign="center",f.textBaseline="middle",f.fillText("!",64,66)}];for(let f of h){let l=o(128,128);n.clearRect(0,0,128,128),f(n),n.restore(),we("roadsign",l)}for(let f of["\u6B62\u307E\u308C","\u5F90\u884C","\u30B9\u30AF\u30FC\u30EB\u30BE\u30FC\u30F3","\u901A\u5B66\u8DEF","\u30D0\u30B9","\u30BF\u30AF\u30B7\u30FC"]){let m=o(128,384);n.clearRect(0,0,128,384),n.fillStyle=f==="\u30B9\u30AF\u30FC\u30EB\u30BE\u30FC\u30F3"||f==="\u901A\u5B66\u8DEF"?"#f6d23a":"#f2f2ee",n.save(),n.scale(1,1),ci(n,f,128/2,8,110,368,Re),n.restore(),n.restore(),we("roadtext",m,"roadtext_"+f)}for(let f=0;f<20;f++){let m=o(320,96);n.fillStyle=r.pick(["#3a2414","#5a3a1e","#2a1a10","#e8dcc0"]),n.fillRect(0,0,320,96),n.strokeStyle="#c9a050",n.lineWidth=4,n.strokeRect(6,6,308,84),n.fillStyle=n.fillStyle==="#e8dcc0"?"#2a1a10":r.pick(["#f2e6c8","#e8c060"]),$t(n,L0[f%L0.length],320/2,96/2+2,60,280,xs),n.restore(),we("kanban",m)}for(let f of bd){let m=o(512,96);n.fillStyle="#0d0f14",n.fillRect(0,0,512,96),n.fillStyle=r.pick(["#ffffff","#ff3b3b","#3bb0ff","#ffd23b"]),$t(n,f,512/2,96/2,70,492,Re),n.restore(),we("company",m)}for(let f of["\u4E00\u756A\u8857","\u3055\u304F\u3089\u901A\u308A","\u30BB\u30F3\u30C8\u30E9\u30EB\u30ED\u30FC\u30C9","\u30B4\u30FC\u30EB\u30C7\u30F3\u8857","\u601D\u3044\u51FA\u6A2A\u4E01","\u4EF2\u898B\u4E16","\u30BB\u30F3\u30BF\u30FC\u8857","\u4E2D\u592E\u901A\u308A"]){let m=o(640,112);n.fillStyle="#120808",n.fillRect(0,0,640,112),n.strokeStyle="#ff2a2a",n.lineWidth=6,n.shadowColor="#ff2a2a",n.shadowBlur=12,n.strokeRect(10,10,620,92),n.fillStyle="#ff3a3a",$t(n,f,640/2,112/2+4,72,580,Re),n.restore(),we("gate",m,"gate_"+f)}for(let f of pc){let m=o(256,96);n.fillStyle="#1b3a6b",n.fillRect(0,0,256,96),n.fillStyle="#fff",$t(n,f.jp,256/2,38,44,236,Re),$t(n,f.name,256/2,78,20,236,xe,"600"),n.restore(),we("plaque",m,"plaque_"+f.id)}for(let f=0;f<30;f++){let m=o(96,128),p=r.pick(["#ffd21f","#ff3b6b","#29d8ff","#ffffff","#3bff9a","#ff8a1f"]);n.fillStyle=p,n.fillRect(0,0,96,128),n.fillStyle="#111",$t(n,r.pick(ka),96/2,30,22,86,Re),n.fillStyle=r.pick(["#111","#d8262e","#1d4fbf"]),n.fillRect(10,50,76,50),n.fillStyle="#fff",$t(n,r.pick(Ba),96/2,75,20,72,xe,"800"),n.restore(),we("poster",m)}{let f=o(128,128);n.fillStyle="#20242a",n.fillRect(0,0,128,128),n.fillStyle="#f4f0e4",n.beginPath(),n.arc(64,64,58,0,7),n.fill(),n.fillStyle="#222";for(let l=0;l<12;l++){let d=l/12*Math.PI*2;n.fillRect(64+Math.sin(d)*48-2,64-Math.cos(d)*48-4,4,8)}n.restore(),we("clock",f)}{let f=o(128,128);n.fillStyle="#1d4fbf",n.fillRect(0,0,128,128),n.fillStyle="#fff",n.font=`900 100px ${xe}`,n.textAlign="center",n.textBaseline="middle",n.fillText("P",64,70),n.restore(),we("parking",f);let l=o(256,128);n.fillStyle="#ffd21f",n.fillRect(0,0,256,128),n.fillStyle="#111",$t(n,"\u7A7A",50,64,80,80,Re),$t(n,"24\u6642\u9593 \xA5300",160,64,34,170,Re),n.restore(),we("coinparking",l);let d=o(128,128);n.fillStyle="#d0201e",n.fillRect(0,0,128,128),n.fillStyle="#fff",$t(n,"\u3012",64,64,90,100,Re),n.restore(),we("post",d);let m=o(256,96);n.fillStyle="#f4f4f4",n.fillRect(0,0,256,96),n.fillStyle="#1d3f9f",$t(n,"\u4EA4\u756A",128,40,50,200,Re),$t(n,"KOBAN",128,80,22,200,xe,"700"),n.restore(),we("koban",m);let p=o(192,64);n.fillStyle="#ffd21f",n.fillRect(0,0,192,64),n.fillStyle="#111",$t(n,"TAXI",96,34,44,170,xe,"900"),n.restore(),we("taxi",p)}{let f=o(320,128);n.fillStyle="#f4f6f8",n.fillRect(0,0,320,128),n.fillStyle="#1a6ad0",n.beginPath(),n.arc(64,64,50,0,7),n.fill(),n.strokeStyle="#fff",n.lineWidth=9,n.beginPath(),n.arc(64,64,34,.6,Math.PI*2-.6),n.stroke(),n.fillStyle="#fff",n.fillRect(40,58,48,12),n.fillStyle="#1a1a1a",$t(n,"\u5730\u4E0B\u9244",214,48,46,190,Re),$t(n,"SUBWAY",214,96,26,190,xe,"700"),["#e8382e","#f0a020","#2aa04a","#8a4ad0"].forEach((l,d)=>{n.fillStyle=l,n.fillRect(140+d*42,116,36,8)}),n.restore(),we("subway",f)}for(let f of["\u4E2D\u592E\u6B69\u9053\u6A4B","\u99C5\u524D\u6B69\u9053\u6A4B","\u5317\u53E3\u6B69\u9053\u6A4B","\u672C\u753A\u6B69\u9053\u6A4B","\u65B0\u753A\u6B69\u9053\u6A4B","\u685C\u6A4B\u6B69\u9053\u6A4B"]){let l=o(320,72);n.fillStyle="#ffffff",n.fillRect(0,0,320,72),n.fillStyle="#1b3a6b",n.fillRect(4,4,312,64),n.fillStyle="#fff",$t(n,f,160,38,44,290,Re),n.restore(),we("hodo",l)}{let f=o(64,64,1);n.fillStyle="#050505",n.fillRect(0,0,64,64),n.restore(),we("screenbase",f)}for(let f of["\u795E\u793E","\u7A32\u8377","\u516B\u5E61\u5BAE","\u5929\u6E80\u5BAE","\u5BFA"]){let l=o(96,256);n.fillStyle="#1b1b1b",n.fillRect(0,0,96,256),n.strokeStyle="#c9a050",n.lineWidth=5,n.strokeRect(6,6,84,244),n.fillStyle="#e8c868",ci(n,f,48,16,60,224,xs),n.restore(),we("shrineplaque",l)}await c(.9);let u=new Ps(e);return u.colorSpace=Ge,u.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),u.generateMipmaps=!0,u.minFilter=Sn,u.needsUpdate=!0,t&&t(1),{texture:u,canvas:e}}var yc=4096,Mc=4096,Rr={},N0=class{constructor(){this.x=0,this.y=0,this.row=0}alloc(t,e){if(this.x+t>yc&&(this.x=0,this.y+=this.row+4,this.row=0),this.y+e>Mc)return console.warn("decal atlas full"),null;let n={x:this.x,y:this.y,w:t,h:e};return this.x+=t+4,this.row=Math.max(this.row,e),n}},L_=["\u99D0\u8F2A\u7981\u6B62","\u7ACB\u5165\u7981\u6B62","\u30B4\u30DF\u6368\u3066\u7981\u6B62","\u6CE8\u610F","\u5DE5\u4E8B\u4E2D","\u79C1\u6709\u5730","\u95A2\u4FC2\u8005\u4EE5\u5916","\u5371\u967A","\u52DF\u96C6\u4E2D","\u30C6\u30CA\u30F3\u30C8\u52DF\u96C6","\u7A7A\u5BA4\u3042\u308A","\u9632\u72AF\u30AB\u30E1\u30E9\u4F5C\u52D5\u4E2D","\u304A\u77E5\u3089\u305B","\u8FF7\u3044\u732B","\u753A\u5185\u4F1A","\u590F\u796D\u308A","\u9632\u707D\u8A13\u7DF4","\u7C97\u5927\u3054\u307F"],_s=["KAZE","RYO","ZEN","NEO","SKY","OZ","KRUSH","TKY","MOMO","JUN","RISE","WAVE","DUST","KOI","FUJI","ONI","HEX","YO!"];function wd(s){let t=document.createElement("canvas");t.width=yc,t.height=Mc;let e=t.getContext("2d"),n=new N0,i=new Lt(4242),r=(f,l,d,m)=>{let p=n.alloc(l,d);p&&(e.save(),e.beginPath(),e.rect(p.x,p.y,p.w,p.h),e.clip(),e.translate(p.x,p.y),m(e,l,d,i),e.restore(),(Rr[f]=Rr[f]||[]).push({u0:(p.x+1)/yc,v0:1-(p.y+p.h-1)/Mc,u1:(p.x+p.w-1)/yc,v1:1-(p.y+1)/Mc,aspect:l/d}))},a=(f,l,d,m,p)=>{let x=e.createRadialGradient(f,l,0,f,l,d);x.addColorStop(0,`rgba(${m},${p})`),x.addColorStop(1,`rgba(${m},0)`),e.fillStyle=x,e.beginPath(),e.arc(f,l,d,0,7),e.fill()};for(let f=0;f<6;f++)r("streak",96,384,(l,d,m,p)=>{for(let g=0;g<14;g++){let _=p.range(4,d-8),v=p.range(2,9),y=p.range(m*.3,m),b=l.createLinearGradient(0,0,0,y),S=p.range(.25,.6);b.addColorStop(0,`rgba(60,52,44,${S})`),b.addColorStop(1,"rgba(60,52,44,0)"),l.fillStyle=b,l.fillRect(_,0,v,y)}let x=l.createLinearGradient(0,0,0,30);x.addColorStop(0,"rgba(50,44,38,0.6)"),x.addColorStop(1,"rgba(50,44,38,0)"),l.fillStyle=x,l.fillRect(0,0,d,30)});for(let f=0;f<4;f++)r("rust",64,256,(l,d,m,p)=>{for(let x=0;x<6;x++){let g=p.range(8,d-14),_=p.range(3,10),v=p.range(m*.4,m),y=l.createLinearGradient(0,0,0,v);y.addColorStop(0,"rgba(140,70,25,0.75)"),y.addColorStop(1,"rgba(150,80,30,0)"),l.fillStyle=y,l.fillRect(g,0,_,v)}});for(let f=0;f<6;f++)r("stain",256,256,(l,d,m,p)=>{for(let x=0;x<18;x++)a(p.range(50,206),p.range(50,206),p.range(20,90),p.pick(["70,64,56","80,74,60","60,60,58"]),p.range(.15,.4));l.strokeStyle="rgba(60,50,40,0.25)",l.lineWidth=2,l.beginPath(),l.ellipse(128,128,p.range(70,110),p.range(60,100),p.next(),0,7),l.stroke()});for(let f=0;f<4;f++)r("moss",384,160,(l,d,m,p)=>{for(let x=0;x<120;x++){let g=m-Math.pow(p.next(),1.8)*m;a(p.range(0,d),g,p.range(6,26),p.pick(["54,82,40","70,92,46","44,64,34","84,96,52"]),p.range(.25,.6))}});for(let f=0;f<3;f++)r("base",512,96,(l,d,m,p)=>{let x=l.createLinearGradient(0,m,0,0);x.addColorStop(0,"rgba(48,44,38,0.75)"),x.addColorStop(.5,"rgba(60,54,46,0.3)"),x.addColorStop(1,"rgba(60,54,46,0)"),l.fillStyle=x,l.fillRect(0,0,d,m);for(let g=0;g<200;g++)l.fillStyle=`rgba(40,36,30,${p.range(.1,.4)})`,l.fillRect(p.range(0,d),m-Math.pow(p.next(),2)*m,p.range(1,4),p.range(1,4))});for(let f=0;f<6;f++)r("crack",256,256,(l,d,m,p)=>{l.strokeStyle="rgba(30,28,26,0.85)";let x=(g,_,v,y,b,S)=>{l.lineWidth=b,l.beginPath(),l.moveTo(g,_);for(let M=0;M<6;M++)v+=p.range(-.6,.6),g+=Math.cos(v)*y/6,_+=Math.sin(v)*y/6,l.lineTo(g,_);if(l.stroke(),S>0)for(let M=0;M<2;M++)p.chance(.6)&&x(g,_,v+p.range(-1,1),y*.6,b*.6,S-1)};x(p.range(20,60),p.range(20,236),p.range(-.4,.4),160,2.5,3)});for(let f=0;f<4;f++)r("oil",256,256,(l,d,m,p)=>{for(let x=0;x<10;x++)a(128+p.range(-50,50),128+p.range(-50,50),p.range(20,80),"30,30,34",p.range(.25,.55))});for(let f=0;f<3;f++)r("tire",512,128,(l,d,m,p)=>{l.strokeStyle="rgba(30,30,30,0.45)";for(let x=0;x<2;x++)l.lineWidth=p.range(12,20),l.beginPath(),l.moveTo(0,30+x*60+p.range(-10,10)),l.bezierCurveTo(170,p.range(10,120),340,p.range(10,120),512,30+x*60+p.range(-10,10)),l.stroke()});for(let f=0;f<4;f++)r("apatch",384,256,(l,d,m,p)=>{l.fillStyle=`rgba(52,52,56,${p.range(.35,.6)})`,l.beginPath(),l.moveTo(p.range(10,40),p.range(10,40)),l.lineTo(d-p.range(10,40),p.range(10,40)),l.lineTo(d-p.range(10,40),m-p.range(10,40)),l.lineTo(p.range(10,40),m-p.range(10,40)),l.closePath(),l.fill(),l.strokeStyle="rgba(25,25,28,0.7)",l.lineWidth=5,l.stroke()});for(let f=0;f<2;f++)r("gum",256,256,(l,d,m,p)=>{for(let x=0;x<40;x++)a(p.range(10,246),p.range(10,246),p.range(3,8),"40,40,40",p.range(.3,.6))});r("puddle",256,256,(f,l,d,m)=>{for(let p=0;p<8;p++)a(128+m.range(-40,40),128+m.range(-40,40),m.range(40,90),"40,44,50",.35)});for(let f=0;f<8;f++)r("manhole",256,256,(l,d,m,p)=>{let x=f>=5;if(l.fillStyle="#3a3836",l.beginPath(),l.arc(128,128,124,0,7),l.fill(),l.strokeStyle="#5a5652",l.lineWidth=8,l.beginPath(),l.arc(128,128,116,0,7),l.stroke(),x){l.fillStyle=p.pick(["#3a6a9a","#4a8a5a","#9a5a7a"]),l.beginPath(),l.arc(128,128,104,0,7),l.fill();for(let g=0;g<5;g++){let _=g/5*6.283;l.fillStyle=p.pick(["#f0a8c0","#f4d24a","#f2f0e8"]),l.beginPath(),l.ellipse(128+Math.cos(_)*40,128+Math.sin(_)*40,34,20,_,0,7),l.fill()}l.fillStyle="#f4d24a",l.beginPath(),l.arc(128,128,18,0,7),l.fill(),l.strokeStyle="#2a2826",l.lineWidth=4,l.beginPath(),l.arc(128,128,104,0,7),l.stroke()}else{let g=f%3;if(l.strokeStyle="#55524e",l.lineWidth=6,g===0)for(let _=0;_<6;_++)l.beginPath(),l.arc(128,128,20+_*16,0,7),l.stroke();else if(g===1)for(let _=-110;_<=110;_+=22)l.beginPath(),l.moveTo(128+_,20),l.lineTo(128+_,236),l.stroke(),l.beginPath(),l.moveTo(20,128+_),l.lineTo(236,128+_),l.stroke();else for(let _=0;_<12;_++)l.beginPath(),l.moveTo(128,128),l.lineTo(128+Math.cos(_/12*6.283)*110,128+Math.sin(_/12*6.283)*110),l.stroke();l.fillStyle="#2a2826",l.beginPath(),l.arc(128,128,22,0,7),l.fill(),l.fillStyle="#6a6660",$t(l,p.pick(["\u4E0B\u6C34","\u6C5A\u6C34","\u96E8\u6C34","\u6771\u4EAC\u90FD","\u6D88\u706B\u6813","\u30AC\u30B9"]),128,128,22,40,Re)}});for(let f=0;f<2;f++)r("drain",256,96,(l,d,m)=>{l.fillStyle="#4a4846",Wa(l,0,0,d,m,6),l.fill(),l.fillStyle="#141414";for(let p=14;p<d-10;p+=16)l.fillRect(p,12,8,m-24)});for(let f=0;f<4;f++)r("hatch",128,128,(l,d,m,p)=>{let x=["#6a6662","#3a6aa8","#c8a020","#5a5652"][f];l.fillStyle="#4a4846",l.fillRect(0,0,d,m),l.fillStyle=x,l.fillRect(8,8,d-16,m-16),l.strokeStyle="rgba(0,0,0,0.4)",l.lineWidth=3;for(let g=20;g<d-16;g+=14)l.beginPath(),l.moveTo(g,14),l.lineTo(g,m-14),l.stroke();l.fillStyle="#f0f0f0",$t(l,["\u4ED5\u5207\u5F01","\u91CF\u6C34\u5668","\u30AC\u30B9","\u70B9\u691C\u53E3"][f],64,64,24,100,Re)});let o=(f,l,d,m,p,x,g)=>{f.save(),f.translate(l,d),f.rotate(p),f.fillStyle=x,f.beginPath(),g==="ginkgo"?(f.moveTo(0,0),f.arc(0,0,m,-2.4,-.7),f.closePath()):f.ellipse(0,0,m,m*.45,0,0,7),f.fill(),f.restore()};for(let f=0;f<4;f++)r("leaves",256,256,(l,d,m,p)=>{let x=f===0?"ginkgo":"leaf",g=f===0?["#e8c030","#f0d040","#d8a820"]:f===1?["#8a5a2a","#a06a30","#6a4a2a"]:f===2?["#c84a2a","#e07030","#a83a20"]:["#5a7a3a","#8a7a3a","#6a5a30"];for(let _=0;_<40;_++)o(l,p.range(10,246),p.range(10,246),p.range(7,13),p.next()*6.3,p.pick(g),x)});r("petals",256,256,(f,l,d,m)=>{for(let p=0;p<90;p++)o(f,m.range(6,250),m.range(6,250),m.range(3,6),m.next()*6.3,m.pick(["#f8c8d8","#f4b0c8","#fff0f4"]),"leaf")});for(let f=0;f<6;f++)r("litter",128,128,(l,d,m,p)=>{let x=f;if(x===0){l.fillStyle="#ecebe6",l.beginPath();for(let g=0;g<9;g++){let _=p.range(25,45);l.lineTo(64+Math.cos(g/9*6.28)*_,64+Math.sin(g/9*6.28)*_)}l.fill(),l.strokeStyle="rgba(0,0,0,0.15)",l.stroke()}else if(x===1){l.save(),l.translate(64,64),l.rotate(p.next()*3),l.fillStyle=p.pick(["#ffd84a","#ff6a8a","#6ac8ff"]),l.fillRect(-36,-26,72,52),l.fillStyle="#222";for(let g=0;g<4;g++)l.fillRect(-28,-18+g*11,p.range(30,56),4);l.restore()}else if(x===2)l.save(),l.translate(64,64),l.rotate(p.next()*3),l.fillStyle=p.pick(["#c82828","#c8c8cc","#2a6ac8"]),l.fillRect(-30,-12,60,24),l.fillStyle="#e0e0e0",l.fillRect(-30,-12,8,24),l.restore();else if(x===3)for(let g=0;g<7;g++)l.save(),l.translate(p.range(20,108),p.range(20,108)),l.rotate(p.next()*6),l.fillStyle="#f0ece0",l.fillRect(-10,-2.5,15,5),l.fillStyle="#d88a40",l.fillRect(5,-2.5,6,5),l.restore();else if(x===4)l.save(),l.translate(64,64),l.rotate(p.next()*3),l.fillStyle="#a07850",l.fillRect(-50,-36,100,72),l.strokeStyle="#7a5838",l.lineWidth=3,l.strokeRect(-50,-36,100,72),l.beginPath(),l.moveTo(-50,0),l.lineTo(50,0),l.stroke(),l.restore();else for(let g=0;g<5;g++)l.fillStyle=p.pick(["#c0c0c0","#e0c040","#d04040"]),l.beginPath(),l.arc(p.range(20,108),p.range(20,108),6,0,7),l.fill()});for(let f=0;f<18;f++)r("poster",192,272,(l,d,m,p)=>{let x=p.pick(["#f4e04a","#e83a4a","#2a5ad8","#1a1a1a","#f4f0e8","#ff8a2a","#3ab87a","#c84ad8","#f0a8c0"]);l.fillStyle=x,l.fillRect(0,0,d,m);let g=x==="#f4f0e8"||x==="#f4e04a"||x==="#f0a8c0"?"#1a1a1a":"#ffffff",_=f%4;if(_===0)l.fillStyle=p.pick(["#ffffff","#1a1a1a","#ff3a5a","#2ad1ff"]),l.beginPath(),l.arc(d/2,m*.42,d*.32,0,7),l.fill();else if(_===1)for(let v=0;v<6;v++)l.fillStyle=p.pick(["#ff3a5a","#ffd84a","#2ad1ff","#ffffff","#1a1a1a"]),l.fillRect(p.range(0,d-60),p.range(30,m-120),p.range(30,90),p.range(20,80));else if(_===2)l.fillStyle=g,ci(l,p.pick(mc.concat(gc)),d*.3,20,52,m-90,xs);else{let v=l.createLinearGradient(0,0,0,m);v.addColorStop(0,p.pick(["#ff4a8a","#4a8aff","#8a4aff"])),v.addColorStop(1,"#1a1030"),l.fillStyle=v,l.fillRect(0,0,d,m*.7),l.fillStyle="rgba(0,0,0,0.6)",l.beginPath(),l.ellipse(d/2,m*.55,40,70,0,0,7),l.fill(),l.beginPath(),l.arc(d/2,m*.3,26,0,7),l.fill()}if(l.fillStyle=g,$t(l,p.pick(ka),d/2,m-58,30,d-20,Re),l.font=`800 18px ${xe}`,$t(l,p.pick(Ba)+" "+p.pick(Ua),d/2,m-24,18,d-24,xe,"800"),p.chance(.4)){l.globalCompositeOperation="destination-out",l.beginPath();let v=p.chance(.5)?0:d;l.moveTo(v,m);for(let y=0;y<8;y++)l.lineTo(v+(v?-1:1)*p.range(10,90),m-y*p.range(6,14));l.lineTo(v,m-110),l.fill(),l.globalCompositeOperation="source-over"}p.chance(.5)&&(l.fillStyle="rgba(255,255,240,0.35)",l.fillRect(0,0,d,m))});for(let f=0;f<16;f++)r("sticker",96,96,(l,d,m,p)=>{let x=p.pick(["#ff3a5a","#ffd84a","#2ad1ff","#ffffff","#1a1a1a","#3ab87a","#ff8a2a","#c84ad8"]),g=x==="#ffffff"||x==="#ffd84a"?"#1a1a1a":"#ffffff";if(l.fillStyle=x,f%3===0)l.beginPath(),l.arc(48,48,44,0,7),l.fill();else if(f%3===1)Wa(l,4,18,88,60,10),l.fill();else{l.beginPath();for(let _=0;_<10;_++){let v=_%2?22:46;l.lineTo(48+Math.cos(_/10*6.283)*v,48+Math.sin(_/10*6.283)*v)}l.fill()}l.fillStyle=g,$t(l,p.pick(_s.concat(["ROCK","LIVE","SK8","PUNK","JAZZ","DJ","\u2605","\u97F3"])),48,50,26,76,xe,"900")});for(let f=0;f<10;f++)r("graffiti",512,192,(l,d,m,p)=>{let x=p.pick(_s),g=p.pick(["#ff3a8a","#3ad1ff","#ffd83a","#7aff5a","#ff7a2a","#c86aff","#f0f0f0"]),_=p.pick(["#1a1a1a","#ffffff","#2a2a6a"]);l.save(),l.translate(d/2,m/2+10),l.rotate(p.range(-.12,.12)),l.font=`900 ${Math.min(150,900/x.length)}px ${xe}`,l.textAlign="center",l.textBaseline="middle",l.lineJoin="round",l.lineWidth=22,l.strokeStyle=_,l.strokeText(x,0,0),l.fillStyle=g,l.fillText(x,0,0),l.lineWidth=4,l.strokeStyle="rgba(255,255,255,0.5)",l.strokeText(x,-3,-4),l.restore(),l.fillStyle=g;for(let v=0;v<6;v++){let y=p.range(80,d-80);l.fillRect(y,m*.7,3,p.range(10,50))}f%3===0&&(l.fillStyle=p.pick(["#b8b4aa","#a8a49a","#c4c0b4"]),l.fillRect(p.range(0,d*.4),p.range(0,m*.3),p.range(d*.3,d*.6),p.range(m*.4,m*.8)))});for(let f=0;f<8;f++)r("notice",160,224,(l,d,m,p)=>{l.fillStyle=p.pick(["#f8f6f0","#fff8c8","#f0f4f8","#fff0f0"]),l.fillRect(0,0,d,m),l.fillStyle=p.pick(["#c82828","#1a1a1a","#2a4ab8"]),$t(l,p.pick(L_),d/2,36,26,d-20,Re),l.fillStyle="#3a3a3a";for(let x=0;x<8;x++)l.fillRect(14,72+x*16,p.range(60,d-28),4);p.chance(.5)&&(l.strokeStyle="#c82828",l.lineWidth=3,l.beginPath(),l.arc(d-34,m-34,18,0,7),l.stroke()),l.fillStyle="rgba(200,200,200,0.8)",l.fillRect(d/2-20,0,40,8)});for(let f=0;f<4;f++)r("peel",256,256,(l,d,m,p)=>{let x=p.pick(["#cfc8bc","#bcc4c8","#d8d0c0","#a8b0a8"]);l.fillStyle=x,l.beginPath();for(let g=0;g<18;g++){let _=p.range(50,118);l.lineTo(128+Math.cos(g/18*6.28)*_,128+Math.sin(g/18*6.28)*_)}l.closePath(),l.fill(),l.strokeStyle="rgba(70,64,56,0.6)",l.lineWidth=3,l.stroke();for(let g=0;g<30;g++)l.fillStyle=`rgba(90,84,74,${p.range(.1,.3)})`,l.fillRect(p.range(40,216),p.range(40,216),p.range(2,8),p.range(2,8))});for(let f=0;f<2;f++)r("brick",256,192,(l,d,m,p)=>{l.save(),l.beginPath();for(let x=0;x<16;x++){let g=p.range(55,92);l.lineTo(128+Math.cos(x/16*6.28)*g*1.3,96+Math.sin(x/16*6.28)*g)}l.closePath(),l.clip(),l.fillStyle="#8a8070",l.fillRect(0,0,d,m);for(let x=0;x<m;x+=22)for(let g=-40;g<d;g+=56)l.fillStyle=p.pick(["#8e4a36","#7a3e2e","#9a5640"]),l.fillRect(g+(x/22%2?28:0)+2,x+2,52,18);l.restore(),l.strokeStyle="rgba(220,214,200,0.9)",l.lineWidth=5,l.beginPath()});for(let f=0;f<3;f++)r("cpatch",256,192,(l,d,m,p)=>{l.fillStyle=p.pick(["#b4b0a6","#c0bcb2","#9c988e"]),l.beginPath(),l.moveTo(p.range(0,30),p.range(0,30));for(let x=0;x<7;x++)l.lineTo(p.range(20,d-20),p.range(20,m-20));l.closePath(),l.fill();for(let x=0;x<120;x++)l.fillStyle=`rgba(80,76,70,${p.range(.05,.25)})`,l.fillRect(p.range(0,d),p.range(0,m),3,3)});for(let f=0;f<2;f++)r("chalk",256,128,(l,d,m,p)=>{l.strokeStyle=f?"#f0e050":"#f4f4f0",l.lineWidth=6,l.lineCap="round",l.beginPath(),l.moveTo(20,64),l.lineTo(200,64),l.lineTo(180,40),l.moveTo(200,64),l.lineTo(180,88),l.stroke(),l.fillStyle=l.strokeStyle,$t(l,String(p.int(10,99))+"-"+p.int(1,9),110,100,24,120,xe,"700")});let c=(f,l,d,m,p,x)=>{f.save(),f.translate(l,d),f.rotate(p),f.fillStyle=x,f.beginPath(),f.moveTo(0,m*.35),f.quadraticCurveTo(-m*1.1,m*.2,-m*.75,-m*.45),f.quadraticCurveTo(-m*.35,-m*.35,0,-m*1.05),f.quadraticCurveTo(m*.35,-m*.35,m*.75,-m*.45),f.quadraticCurveTo(m*1.1,m*.2,0,m*.35),f.fill(),f.strokeStyle="rgba(20,40,10,0.35)",f.lineWidth=Math.max(1,m*.08),f.beginPath(),f.moveTo(0,m*.3),f.lineTo(0,-m*.8),f.stroke(),f.restore()},h=[["#3f6a2a","#4f7d32","#2f5522","#5e8c3a"],["#4a7430","#5d8a38","#38602a","#6f9a44"],["#3a5e2c","#2e4e22","#4b6e34","#56783a"],["#5a7a30","#6e8a3a","#7a6a2e","#48682a"]];for(let f=0;f<8;f++)r("ivy",256,256,(l,d,m,p)=>{let x=h[f%4];l.strokeStyle="#4a3a26",l.lineWidth=3;for(let g=0;g<5;g++){l.beginPath();let _=p.range(40,216),v=250;l.moveTo(_,v);for(let y=0;y<6;y++)_+=p.range(-30,30),v-=p.range(25,45),l.lineTo(_,v);l.stroke()}for(let g=0;g<230;g++){let _=p.next()*6.283,v=Math.pow(p.next(),.7)*118,y=128+Math.cos(_)*v*1.02,b=128+Math.sin(_)*v,S=1-v/140;c(l,y,b,p.range(9,17)*(.7+S*.5),p.range(-.7,.7)+Math.PI,p.pick(x))}for(let g=0;g<25;g++)c(l,p.range(30,226),p.range(30,226),p.range(7,11),p.range(2.4,3.9),"#86a84e")});for(let f=0;f<6;f++)r("vine",96,384,(l,d,m,p)=>{let x=h[f%4],g=p.int(3,5);for(let _=0;_<g;_++){let v=p.range(20,76),y=p.range(m*.45,m-6);l.strokeStyle="#4a4026",l.lineWidth=2,l.beginPath(),l.moveTo(v,0);let b=[];for(let S=0;S<y;S+=12)v+=p.range(-3,3),l.lineTo(v,S),b.push([v,S]);l.stroke();for(let[S,M]of b){let w=9*(1-M/m*.6);c(l,S+p.range(-6,6),M+p.range(-4,4),w*p.range(.8,1.3),Math.PI+p.range(-.9,.9),p.pick(x)),p.chance(.5)&&c(l,S+p.range(-10,10),M,w*.8,Math.PI+p.range(-1.2,1.2),p.pick(x))}}for(let _=0;_<30;_++)c(l,p.range(6,90),p.range(0,40),p.range(8,13),Math.PI+p.range(-.8,.8),p.pick(x))});for(let f=0;f<6;f++)r("weed",128,96,(l,d,m,p)=>{let x=["#5a7a32","#6e8a3a","#4a6a2a","#7a8a40","#8a9a4a"],g=p.int(14,26);for(let _=0;_<g;_++){let v=64+p.range(-26,26),y=p.range(30,92),b=p.range(-40,40);l.strokeStyle=p.pick(x),l.lineWidth=p.range(2,4),l.lineCap="round",l.beginPath(),l.moveTo(v,m),l.quadraticCurveTo(v+b*.3,m-y*.6,v+b,m-y),l.stroke()}if(f%3===0)for(let _=0;_<5;_++)l.fillStyle=p.pick(["#f0e040","#f4f4f0","#c070d0"]),l.beginPath(),l.arc(p.range(30,98),p.range(10,50),p.range(3,5),0,7),l.fill();if(f%3===1)for(let _=0;_<6;_++)c(l,64+p.range(-30,30),m-p.range(4,30),p.range(7,11),Math.PI+p.range(-1,1),p.pick(x))});for(let f=0;f<4;f++)r("crackweed",256,96,(l,d,m,p)=>{l.strokeStyle="rgba(40,36,30,0.5)",l.lineWidth=3,l.beginPath(),l.moveTo(0,48+p.range(-10,10));for(let x=0;x<=d;x+=24)l.lineTo(x,48+p.range(-8,8));l.stroke();for(let x=0;x<40;x++){let g=p.range(8,d-8);l.fillStyle=p.pick(["#4a6a2a","#5a7a32","#6a8a3a","#3e5a26"]),l.beginPath(),l.arc(g,48+p.range(-10,10),p.range(3,9),0,7),l.fill()}for(let x=0;x<6;x++)c(l,p.range(20,d-20),48+p.range(-12,12),p.range(8,13),p.next()*6.3,"#5e8a36")});for(let f=0;f<4;f++)r("mural",768,384,(l,d,m,p)=>{let x=p.pick([["#ff4a6a","#ffd23a","#2ac8ff","#1a1a2a","#f4f0e8"],["#3ad18a","#1a6aff","#ff7a2a","#1a1a1a","#ffffff"],["#c84aff","#ff4ab8","#3ae0ff","#24124a","#fff0a0"],["#ff6a3a","#2a3a8a","#f4c43a","#e8e0d0","#1a1a1a"]]);l.fillStyle=x[3],l.fillRect(0,0,d,m);for(let _=0;_<7;_++)l.fillStyle=x[_%3],l.beginPath(),l.arc(p.range(0,d),p.range(0,m),p.range(40,160),0,7),l.fill();if(f%2===0){l.strokeStyle=x[4],l.lineWidth=10;for(let _=0;_<6;_++){l.beginPath();for(let v=0;v<=d;v+=20)l.lineTo(v,m*.55+_*22+Math.sin(v*.02+_)*30);l.stroke()}}else{let _=d*p.range(.3,.7),v=m*.5;l.fillStyle=x[4],l.beginPath(),l.arc(_,v,120,0,7),l.fill(),l.fillStyle=x[3],l.beginPath(),l.arc(_-40,v-20,18,0,7),l.arc(_+40,v-20,18,0,7),l.fill(),l.lineWidth=10,l.strokeStyle=x[3],l.beginPath(),l.arc(_,v+10,55,.2,Math.PI-.2),l.stroke(),l.fillStyle=x[0],l.beginPath(),l.arc(_-75,v+30,16,0,7),l.arc(_+75,v+30,16,0,7),l.fill()}l.save(),l.translate(d*.5,m*.22),l.rotate(p.range(-.08,.08)),l.font=`900 72px ${xe}`,l.textAlign="center",l.textBaseline="middle",l.lineJoin="round",l.lineWidth=14,l.strokeStyle=x[3];let g=p.pick(_s)+" "+p.pick(["CREW","TOKYO","2026","LOVE","ART"]);l.strokeText(g,0,0),l.fillStyle=x[4],l.fillText(g,0,0),l.restore();for(let _=0;_<20;_++)l.fillStyle=`rgba(230,225,215,${p.range(.05,.2)})`,l.fillRect(p.range(0,d),p.range(0,m),p.range(20,80),p.range(10,40));l.globalCompositeOperation="destination-out";for(let _=0;_<40;_++)l.beginPath(),l.arc(p.chance(.5)?p.range(0,12):d-p.range(0,12),p.range(0,m),p.range(4,16),0,7),l.fill();l.globalCompositeOperation="source-over"});for(let f=0;f<10;f++)r("tag",256,96,(l,d,m,p)=>{let x=p.pick(["#1a1a1a","#1a1a1a","#f0f0f0","#ff3a6a","#2a6aff","#c8c8c8","#5aff4a","#ffd83a"]);l.strokeStyle=x,l.lineCap="round",l.lineJoin="round",l.lineWidth=p.range(4,8);let g=p.pick(_s);if(l.save(),l.translate(20,62),l.rotate(p.range(-.25,.08)),l.transform(1,0,p.range(-.5,-.2),1,0,0),l.font=`italic 700 ${p.int(48,66)}px ${xe}`,l.textBaseline="middle",l.strokeText(g,0,0),l.beginPath(),l.moveTo(0,26),l.quadraticCurveTo(90,40,200,18),l.stroke(),p.chance(.4)&&(l.beginPath(),l.moveTo(10,-36),l.lineTo(20,-50),l.lineTo(30,-38),l.lineTo(40,-52),l.lineTo(50,-36),l.stroke()),l.restore(),p.chance(.5))for(let _=0;_<4;_++)l.fillStyle=x,l.fillRect(p.range(30,220),p.range(60,80),2,p.range(6,16))});for(let f=0;f<4;f++)r("buff",384,192,(l,d,m,p)=>{l.fillStyle=p.pick(["#b8b4aa","#c4c0b6","#a8a8a2","#cfc6b4","#9ea4a6"]),l.beginPath(),l.moveTo(p.range(0,20),p.range(0,20)),l.lineTo(d-p.range(0,30),p.range(0,25)),l.lineTo(d-p.range(0,20),m-p.range(0,30)),l.lineTo(p.range(0,30),m-p.range(0,20)),l.fill();for(let x=0;x<18;x++)l.fillStyle=`rgba(255,255,255,${p.range(.02,.07)})`,l.fillRect(0,p.range(0,m),d,p.range(4,14));l.globalAlpha=.12,l.font=`900 110px ${xe}`,l.fillStyle="#1a1a1a",l.textAlign="center",l.textBaseline="middle",l.fillText(p.pick(_s),d/2,m/2),l.globalAlpha=1});for(let f=0;f<6;f++)r("stickers",160,192,(l,d,m,p)=>{for(let x=0;x<p.int(5,10);x++){let g=p.pick(["#ff3a5a","#ffd84a","#2ad1ff","#ffffff","#1a1a1a","#3ab87a","#ff8a2a","#c84ad8","#f4f0e0"]),_=g==="#ffffff"||g==="#ffd84a"||g==="#f4f0e0"?"#1a1a1a":"#ffffff";l.save(),l.translate(p.range(30,d-30),p.range(30,m-30)),l.rotate(p.range(-.6,.6));let v=p.range(36,70),y=p.range(24,50);l.fillStyle=g,p.chance(.3)?(l.beginPath(),l.arc(0,0,v/2,0,7),l.fill()):(Wa(l,-v/2,-y/2,v,y,4),l.fill()),l.fillStyle=_,$t(l,p.pick(_s.concat(["LIVE","SK8","PUNK","DJ","\u2605","\u97F3","\u796D","NO WAR","OI!"])),0,2,16,v-6,xe,"900"),p.chance(.35)&&(l.fillStyle="rgba(255,255,255,0.4)",l.fillRect(-v/2,-y/2,v,y)),l.restore()}});for(let f=0;f<6;f++)r("flyer",128,176,(l,d,m,p)=>{let x=p.chance(.5);if(l.fillStyle=x?p.pick(["#ff7ab0","#ffe84a","#7aff9a","#7ad8ff","#ffa84a"]):"#f0eee6",l.fillRect(0,0,d,m),l.fillStyle="#141414",l.font=`900 30px ${xe}`,$t(l,p.pick(["LIVE","GIG","CLUB","PARTY","NIGHT","FEST"]),d/2,28,30,d-12,xe,"900"),p.chance(.5))l.beginPath(),l.arc(d/2,82,30,0,7),l.fill();else for(let g=0;g<5;g++)l.fillRect(p.range(8,d-40),p.range(50,110),p.range(20,50),p.range(8,30));if($t(l,p.pick(_s)+" / "+p.pick(_s),d/2,130,16,d-12,xe,"800"),$t(l,p.int(1,12)+"."+p.int(1,28)+" "+p.pick(["SHIBUYA","KOENJI","SHIMOKITA","NAKANO"]),d/2,152,13,d-12,xe,"700"),l.globalCompositeOperation="destination-out",p.chance(.6)){l.beginPath(),l.moveTo(0,m);for(let g=0;g<=d;g+=10)l.lineTo(g,m-p.range(0,24));l.lineTo(d,m),l.fill()}l.globalCompositeOperation="source-over"});for(let f=0;f<3;f++)r("butts",128,128,(l,d,m,p)=>{for(let x=0;x<p.int(5,12);x++)l.save(),l.translate(p.range(10,118),p.range(10,118)),l.rotate(p.next()*6.3),l.fillStyle="#ede8dc",l.fillRect(-7,-2,10,4),l.fillStyle=p.chance(.7)?"#d08a3a":"#e8e0d0",l.fillRect(3,-2,5,4),l.fillStyle="rgba(60,50,40,0.8)",l.fillRect(-8,-2,1.5,4),l.restore();for(let x=0;x<6;x++)l.fillStyle="rgba(120,115,105,0.6)",l.beginPath(),l.arc(p.range(10,118),p.range(10,118),p.range(1,3),0,7),l.fill()});for(let f=0;f<4;f++)r("cans",128,128,(l,d,m,p)=>{l.save(),l.translate(64,64),l.rotate(p.next()*6.3);let x=p.pick(["#c8282e","#2a5ac8","#e8e8e0","#2aa04a","#f0c020","#1a1a1a"]);l.fillStyle=x,l.beginPath(),l.moveTo(-28,-10),l.lineTo(-6,-14),l.lineTo(4,-6),l.lineTo(26,-12),l.lineTo(28,12),l.lineTo(6,8),l.lineTo(-8,14),l.lineTo(-28,10),l.fill(),l.fillStyle="#c8c8cc",l.fillRect(-32,-11,5,22),l.fillRect(27,-12,5,24),l.fillStyle="rgba(255,255,255,0.45)",l.fillRect(-20,-8,30,4),l.restore();for(let g=0;g<p.int(1,4);g++)l.fillStyle=p.pick(["#c0c0c0","#e0c040","#d04040","#2a6ac8"]),l.beginPath(),l.arc(p.range(14,114),p.range(14,114),5,0,7),l.fill(),l.strokeStyle="rgba(0,0,0,0.3)",l.stroke()});for(let f=0;f<4;f++)r("paper",128,128,(l,d,m,p)=>{if(l.save(),l.translate(64,64),l.rotate(p.next()*6.3),f===0){l.fillStyle="#f4f2ec",l.fillRect(-12,-40,24,80),l.fillStyle="#9a9a9a";for(let x=0;x<10;x++)l.fillRect(-8,-34+x*7,p.range(8,16),2)}else if(f===1)l.fillStyle="#b08a5a",l.fillRect(-46,-30,92,60),l.strokeStyle="#8a6a40",l.lineWidth=3,l.beginPath(),l.moveTo(-46,4),l.lineTo(46,4),l.stroke(),l.fillStyle="#5a4630",$t(l,"FRAGILE",0,-12,14,70,xe,"800");else if(f===2){l.fillStyle="rgba(240,240,236,0.92)",l.beginPath();for(let x=0;x<12;x++){let g=p.range(22,44);l.lineTo(Math.cos(x/12*6.28)*g,Math.sin(x/12*6.28)*g)}l.fill(),l.strokeStyle="rgba(0,0,0,0.12)",l.lineWidth=2;for(let x=0;x<6;x++)l.beginPath(),l.moveTo(p.range(-30,30),p.range(-30,30)),l.lineTo(p.range(-30,30),p.range(-30,30)),l.stroke()}else{l.fillStyle=p.pick(["#ffd84a","#ff8ab0","#8ad0ff"]),l.fillRect(-30,-40,60,80),l.fillStyle="#222";for(let x=0;x<6;x++)l.fillRect(-24,-30+x*11,p.range(20,48),4)}l.restore()});let u=new Ps(t);return u.colorSpace=Ge,u.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),u.generateMipmaps=!0,u.minFilter=Sn,u.needsUpdate=!0,u}var z_=Math.max(1,Nn.length),N_=Nn.map(s=>{if(!s.bays||s.name.startsWith("G_")||s.bays===1&&s.floors===1)return new Nt(0,0);let t=s.lgrid||[s.bays,s.floors];return new Nt(t[0],t[1])}),Bt={uAlbedoArr:{value:null},uEmissiveArr:{value:null},uNight:{value:0},uLamps:{value:0},uOcc:{value:.8},uOffice:{value:1},uWet:{value:0},uRain:{value:0},uTime:{value:0},uWind:{value:.4},uRefl:{value:null},uReflOn:{value:0},uReflMat:{value:new de},uRiverSdf:{value:null},uRiverRect:{value:new be(-1200,-1200,2400,2400)},uFadeFar:{value:260},uFadeClose:{value:120},uGlowBoost:{value:1},uFogDensity:{value:.0012},uFogColor:{value:new ft},uSignBoost:{value:1},uGrid:{value:N_}},D0=`
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
`;function D_(s,t){for(let i in Bt)s.uniforms[i]=Bt[i];let e=t.defines&&t.defines.DETAIL,n=t.defines&&t.defines.CLOSE?"uFadeClose":"uFadeFar";s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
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
      uniform vec2 uGrid[${z_}]; uniform float uOffice;
      varying vec4 vData; varying vec2 vTUv; varying vec3 vWPos; varying vec4 vReflCoord;
      ${D0}
      // Lived-in windows: every window cell (unique per building through its uv offset)
      // switches on and off on its own slow random schedule, with its own colour,
      // brightness and curtains or blinds.
      vec3 windowLight(vec4 tE, float occ, int layer) {
        vec3 e = tE.rgb * tE.rgb;
        vec2 grid = uGrid[layer];
        if (grid.x < 0.5 || tE.a < 0.05) return e * step(tE.a, occ);
        vec2 cf = vTUv * grid;
        vec2 cell = floor(cf);
        vec2 loc = cf - cell;
        float h1 = h12(cell * vec2(1.13, 7.71) + 0.5);
        float h2 = h12(cell.yx * vec2(3.7, 1.9) + 11.3);
        // switching period between ~1.5 and ~8 minutes; a third of the windows never change
        float per = mix(90.0, 480.0, h1);
        float k = h2 < 0.33 ? 0.0 : floor(uTime / per + h2 * 13.0);
        // strongly coloured panes (bars, karaoke, love hotels) keep their colour and keep nightlife hours
        float mx = max(e.r, max(e.g, e.b)), mn = min(e.r, min(e.g, e.b));
        float sat = (mx - mn) / max(mx, 1e-4);
        bool neon = sat > 0.45;
        bool cool = !neon && e.b > e.r * 1.02;
        float hs = h12(cell + vec2(k * 17.31, k * 3.17) + 0.7);
        if (hs > occ * (neon ? 0.88 : cool ? uOffice * 0.85 : 0.72)) return vec3(0.0);
        float hc = h12(cell + 37.7);
        float lum = dot(e, vec3(0.3, 0.55, 0.15));
        vec3 tint = cool
          ? (hc < 0.7 ? vec3(0.86, 0.93, 1.0) : hc < 0.9 ? vec3(1.0, 0.97, 0.9) : vec3(1.0, 0.85, 0.62))
          : (hc < 0.4 ? vec3(1.0, 0.76, 0.48) : hc < 0.72 ? vec3(1.0, 0.86, 0.66) : hc < 0.9 ? vec3(1.0, 0.95, 0.86) : vec3(0.84, 0.92, 1.0));
        e = mix(e, lum * tint * 1.3, 0.7 * (1.0 - smoothstep(0.25, 0.45, sat)));
        e *= mix(0.45, 1.25, h12(cell + 71.1));
        float hb = h12(cell + 5.5);
        if (hb < 0.16) e *= 0.5 + 0.5 * step(0.42, fract(loc.y * 26.0));               // blinds
        else if (hb < 0.34) e *= mix(0.3, 1.0, smoothstep(0.08, 0.2, abs(loc.x - (hb < 0.25 ? 0.2 : 0.8)) - 0.12)); // curtain
        else if (hb < 0.4) e *= mix(0.45, 1.0, smoothstep(0.55, 0.7, loc.y));        // half drawn
        if (hc > 0.965 && !neon) e = lum * vec3(0.5, 0.68, 1.25) * (0.55 + 0.45 * vnoise(vec2(uTime * 2.3, cell.x * 7.0 + cell.y))); // TV glow
        return e;
      }`).replace("#include <map_fragment>",`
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
          totalEmissiveRadiance = windowLight(tE, vData.w * uOcc, int(vData.x + 0.5)) * uNight * 2.2;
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
      #include <opaque_fragment>`)}function Va(s=!1,t={}){let e=new ri({vertexColors:!0,roughness:.92,metalness:0,envMapIntensity:1,side:t.doubleSide?bn:ai});return e.defines=s?{DETAIL:1}:{},t.close&&(e.defines.CLOSE=1),e.onBeforeCompile=n=>D_(n,e),e.customProgramCacheKey=()=>"city"+(s?"D":"S")+(t.doubleSide?"2":"1")+(t.close?"C":""),e}function F0(s,t=!1){let e=new ri({map:s,vertexColors:!0,roughness:.55,metalness:0,alphaTest:.5,side:ai});return e.defines=t?{DETAIL:1}:{},e.onBeforeCompile=n=>{for(let i in Bt)n.uniforms[i]=Bt[i];n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
        attribute vec4 aData; varying vec4 vData; varying vec3 vWPos;`).replace("#include <project_vertex>",`#include <project_vertex>
        vData = aData; vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
        uniform float uNight; uniform float uLamps; uniform float uTime; uniform float uFadeFar; uniform float uSignBoost;
        varying vec4 vData; varying vec3 vWPos;
        ${D0}`).replace("#include <map_fragment>",`#include <map_fragment>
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
        }`)},e.customProgramCacheKey=()=>"sign"+(t?"D":"S"),e}function O0(s=!0){return new _e({uniforms:Bt,defines:s?{DETAIL:1}:{},vertexShader:`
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
      }`,transparent:!0,depthWrite:!1,blending:Vi,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}function Td(s){return new _e({uniforms:{...Bt,uMap:{value:s}},vertexShader:`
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
      }`,transparent:!0,depthWrite:!1,blending:xl,blendEquation:Xi,blendSrc:vl,blendDst:xa,blendSrcAlpha:xa,blendDstAlpha:_l,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-4})}function Ed(s){let t=new ri({map:s,vertexColors:!0,roughness:.8,metalness:0,alphaTest:.5,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-4});return t.onBeforeCompile=e=>{for(let n in Bt)e.uniforms[n]=Bt[n];e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
        attribute vec4 aData; varying vec4 vData; varying vec3 vWPos; uniform float uTime; uniform float uWind;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        if ((int(aData.z + 0.5) & 16) != 0) {
          // hanging vines and weeds move in the wind
          float sw = sin(uTime * 1.7 + position.x * 0.6 + position.z * 0.45) + 0.5 * sin(uTime * 2.9 + position.z * 0.9);
          transformed.x += sw * 0.05 * (0.4 + uWind);
          transformed.z += cos(uTime * 1.4 + position.x * 0.5) * 0.035 * (0.4 + uWind);
        }`).replace("#include <project_vertex>",`#include <project_vertex>
        vData = aData; vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
        uniform float uFadeClose; uniform float uWet;
        varying vec4 vData; varying vec3 vWPos;
        ${D0}`).replace("#include <map_fragment>",`#include <map_fragment>
        {
          float dd = distance(vWPos.xz, cameraPosition.xz);
          float fade = smoothstep(uFadeClose - 30.0, uFadeClose, dd);
          if (fade > 0.0 && h12(gl_FragCoord.xy) < fade) discard;
        }`).replace("#include <roughnessmap_fragment>",`
        float roughnessFactor = roughness;
        if ((int(vData.z + 0.5) & 1) != 0) { roughnessFactor = mix(roughness, 0.12, uWet); diffuseColor.rgb *= mix(1.0, 0.6, uWet); }`)},t.customProgramCacheKey=()=>"decal",t}var pe=1,Rd=2,ve=4,Qt=8,qe=16;var jn=class{constructor(t=4096){this.cap=t,this.icap=t*2,this.n=0,this.ni=0,this.pos=new Float32Array(t*3),this.nrm=new Float32Array(t*3),this.uv=new Float32Array(t*2),this.col=new Uint8Array(t*4),this.dat=new Float32Array(t*4),this.idx=new Uint32Array(this.icap),this.ox=0,this.oy=0,this.oz=0,this.c=1,this.s=0,this.cr=255,this.cg=255,this.cb=255,this.layer=0,this.emis=0,this.flags=0,this.occ=0}get empty(){return this.ni===0}grow(t,e){if(this.n+t>this.cap){let n=this.cap*2;for(;this.n+t>n;)n*=2;let i=(r,a,o)=>{let c=new o(n*a);return c.set(r),c};this.pos=i(this.pos,3,Float32Array),this.nrm=i(this.nrm,3,Float32Array),this.uv=i(this.uv,2,Float32Array),this.col=i(this.col,4,Uint8Array),this.dat=i(this.dat,4,Float32Array),this.cap=n}if(this.ni+e>this.icap){let n=this.icap*2;for(;this.ni+e>n;)n*=2;let i=new Uint32Array(n);i.set(this.idx),this.idx=i,this.icap=n}}at(t,e,n,i=0){return this.ox=t,this.oy=e,this.oz=n,this.c=Math.cos(i),this.s=Math.sin(i),this}reset(){return this.at(0,0,0,0)}rgb(t,e,n){return this.cr=U0(t*255),this.cg=U0(e*255),this.cb=U0(n*255),this}hex(t){return typeof t=="string"&&(t=parseInt(t.slice(1),16)),this.cr=bc[t>>16&255],this.cg=bc[t>>8&255],this.cb=bc[t&255],this}white(){return this.cr=this.cg=this.cb=255,this}mat(t,e=0,n=0,i=0){return this.layer=t,this.emis=e,this.flags=n,this.occ=i,this}vert(t,e,n,i,r,a,o,c){let h=this.n++,u=this.c,f=this.s,l=h*3;this.pos[l]=this.ox+t*u+n*f,this.pos[l+1]=this.oy+e,this.pos[l+2]=this.oz-t*f+n*u,this.nrm[l]=i*u+a*f,this.nrm[l+1]=r,this.nrm[l+2]=-i*f+a*u,this.uv[h*2]=o,this.uv[h*2+1]=c;let d=h*4;return this.col[d]=this.cr,this.col[d+1]=this.cg,this.col[d+2]=this.cb,this.col[d+3]=255,this.dat[d]=this.layer,this.dat[d+1]=this.emis,this.dat[d+2]=this.flags,this.dat[d+3]=this.occ,h}tri(t,e,n){let i=this.ni;this.idx[i]=t,this.idx[i+1]=e,this.idx[i+2]=n,this.ni+=3}quad(t,e,n,i,r,a,o,c,h,u,f,l,d=0,m=0,p=1,x=1){this.grow(4,6);let g=i-t,_=r-e,v=a-n,y=u-t,b=f-e,S=l-n,M=_*S-v*b,w=v*y-g*S,A=g*b-_*y,E=Math.hypot(M,w,A)||1;M/=E,w/=E,A/=E;let R=this.vert(t,e,n,M,w,A,d,m);return this.vert(i,r,a,M,w,A,p,m),this.vert(o,c,h,M,w,A,p,x),this.vert(u,f,l,M,w,A,d,x),this.tri(R,R+1,R+2),this.tri(R,R+2,R+3),this}wall(t,e,n,i,r,a,o,c,h,u){return this.quad(t,r,e,n,r,i,n,a,i,t,a,e,o,c,h,u),this}wallT(t,e,n,i,r,a,o,c,h=0,u=0){let f=Math.hypot(n-t,i-e);return this.wall(t,e,n,i,r,a,h/o,(r+u)/c,(h+f)/o,(a+u)/c),this}flat(t,e,n,i,r,a=4,o=!1){let c=t/a,h=n/a,u=-i/a,f=-e/a;return o?this.quad(t,r,e,n,r,e,n,r,i,t,r,i,c,f,h,u):this.quad(t,r,i,n,r,i,n,r,e,t,r,e,c,u,h,f),this}flatUV(t,e,n,i,r,a=0,o=0,c=1,h=1){return this.quad(t,r,i,n,r,i,n,r,e,t,r,e,a,o,c,h),this}box(t,e,n,i,r,a,o=null){let c=o&&o.tile||Ad(this.layer),h=o&&o.sides!==void 0?o.sides:15,u=!o||o.top!==!1,f=o&&o.bottom,l=this.layer,d=o&&o.sideLayer!==void 0?o.sideLayer:l,m=o&&o.topLayer!==void 0?o.topLayer:l;return this.layer=d,h&1&&this.wallT(i,n,t,n,e,r,c,c,-i),h&2&&this.wallT(i,a,i,n,e,r,c,c,-a),h&4&&this.wallT(t,a,i,a,e,r,c,c,t),h&8&&this.wallT(t,n,t,a,e,r,c,c,n),this.layer=m,u&&this.flat(t,n,i,a,r,o&&o.topTile||c),f&&this.flat(t,n,i,a,e,c,!0),this.layer=l,this}cbox(t,e,n,i,r,a,o){return this.box(t-i/2,e,n-a/2,t+i/2,e+r,n+a/2,o),this}beam(t,e,n,i,r,a,o,c){let h=i-t,u=a-n,f=r-e,l=Math.hypot(h,u)||1e-6,d=-u/l*o/2,m=h/l*o/2,p=c/2,x=[t+d,e-p,n+m],g=[t-d,e-p,n-m],_=[t-d,e+p,n-m],v=[t+d,e+p,n+m],y=[x[0]+h,x[1]+f,x[2]+u],b=[g[0]+h,g[1]+f,g[2]+u],S=[_[0]+h,_[1]+f,_[2]+u],M=[v[0]+h,v[1]+f,v[2]+u],w=(A,E,R,L)=>this.quad(A[0],A[1],A[2],E[0],E[1],E[2],R[0],R[1],R[2],L[0],L[1],L[2],0,0,l/2,.5);return w(v,M,S,_),w(g,b,y,x),w(x,y,M,v),w(_,S,b,g),this}cyl(t,e,n,i,r,a,o=8,c=1,h=1){this.grow(o*4+2*(o+1),o*12);let u=e+a;for(let f=0;f<o;f++){let l=f/o*Math.PI*2,d=(f+1)/o*Math.PI*2,m=Math.cos(l),p=Math.sin(l),x=Math.cos(d),g=Math.sin(d),_=Math.cos((l+d)/2),v=Math.sin((l+d)/2),y=this.n,b=(i-r)/a,S=Math.hypot(1,b);this.vert(t+m*i,e,n+p*i,m/S,b/S,p/S,f/o*h,0),this.vert(t+x*i,e,n+g*i,x/S,b/S,g/S,(f+1)/o*h,0),this.vert(t+x*r,u,n+g*r,x/S,b/S,g/S,(f+1)/o*h,1),this.vert(t+m*r,u,n+p*r,m/S,b/S,p/S,f/o*h,1),this.tri(y,y+2,y+1),this.tri(y,y+3,y+2)}return c&1&&r>0&&this.disc(t,u,n,r,o,!1),c&2&&i>0&&this.disc(t,e,n,i,o,!0),this}cylUV(t,e,n,i,r,a,o,c,h,u,f,l){let d=e+o/2;for(let m=0;m<2;m++){let p=m?d:e,x=m?e+o:d,g=m?r:i,_=m?a:r,v=m?(u+l)/2:u,y=m?l:(u+l)/2;this.grow(c*4,c*6);for(let b=0;b<c;b++){let S=b/c*Math.PI*2,M=(b+1)/c*Math.PI*2,w=Math.cos(S),A=Math.sin(S),E=Math.cos(M),R=Math.sin(M),L=h+(f-h)*(b/c),N=h+(f-h)*((b+1)/c),P=this.n,U=m?.3:-.3;this.vert(t+w*g,p,n+A*g,w,U,A,L,v),this.vert(t+E*g,p,n+R*g,E,U,R,N,v),this.vert(t+E*_,x,n+R*_,E,U,R,N,y),this.vert(t+w*_,x,n+A*_,w,U,A,L,y),this.tri(P,P+2,P+1),this.tri(P,P+3,P+2)}}return this}disc(t,e,n,i,r=8,a=!1){this.grow(r+1,r*3);let o=a?-1:1,c=this.vert(t,e,n,0,o,0,.5,.5);for(let h=0;h<r;h++){let u=h/r*Math.PI*2;this.vert(t+Math.cos(u)*i,e,n+Math.sin(u)*i,0,o,0,.5+Math.cos(u)*.5,.5+Math.sin(u)*.5)}for(let h=0;h<r;h++){let u=c+1+h,f=c+1+(h+1)%r;a?this.tri(c,u,f):this.tri(c,f,u)}return this}blob(t,e,n,i,r,a,o=7,c=5,h=.15,u=1){this.grow((o+1)*(c+1),o*c*6);let f=this.n,l=u*9301+49297,d=()=>(l=(l*9301+49297)%233280,l/233280),m=[];for(let p=0;p<=o;p++)m.push(1+(d()-.5)*h*2);for(let p=0;p<=c;p++){let x=p/c*Math.PI,g=Math.sin(x),_=Math.cos(x);for(let v=0;v<=o;v++){let y=v/o*Math.PI*2,b=p===0||p===c?1:m[v%o]*(1+(d()-.5)*h),S=Math.cos(y)*g,M=_,w=Math.sin(y)*g;this.vert(t+S*i*b,e+M*r*b,n+w*a*b,S,M,w,v/o*2,p/c*2)}}for(let p=0;p<c;p++)for(let x=0;x<o;x++){let g=f+p*(o+1)+x,_=g+o+1;this.tri(g,g+1,_),this.tri(g+1,_+1,_)}return this}hipRoof(t,e,n,i,r,a,o=.4,c=3){t-=o,e-=o,n+=o,i+=o;let h=n-t,u=i-e,f=r+a;if(h>=u){let l=u/2,d=t+l,m=n-l,p=(e+i)/2;this.quad(t,r,i,n,r,i,m,f,p,d,f,p,0,0,h/c,l/c*1.3),this.quad(n,r,e,t,r,e,d,f,p,m,f,p,0,0,h/c,l/c*1.3),this.triFace(n,r,i,n,r,e,m,f,p,u/c,l/c),this.triFace(t,r,e,t,r,i,d,f,p,u/c,l/c)}else{let l=h/2,d=e+l,m=i-l,p=(t+n)/2;this.quad(n,r,i,n,r,e,p,f,d,p,f,m,0,0,u/c,l/c*1.3),this.quad(t,r,e,t,r,i,p,f,m,p,f,d,0,0,u/c,l/c*1.3),this.triFace(t,r,i,n,r,i,p,f,m,h/c,l/c),this.triFace(n,r,e,t,r,e,p,f,d,h/c,l/c)}return this}gableRoof(t,e,n,i,r,a,o,c=.4,h=3,u=null){t-=c,e-=c,n+=c,i+=c;let f=r+a;if(o){let l=(e+i)/2,d=n-t,m=(i-e)/2;this.quad(t,r,i,n,r,i,n,f,l,t,f,l,0,0,d/h,m/h*1.3),this.quad(n,r,e,t,r,e,t,f,l,n,f,l,0,0,d/h,m/h*1.3);let p=this.layer;u!==null&&(this.layer=u),this.triFace(n-c,r,i-c,n-c,r,e+c,n-c,f,l,1,1),this.triFace(t+c,r,e+c,t+c,r,i-c,t+c,f,l,1,1),this.layer=p}else{let l=(t+n)/2,d=i-e,m=(n-t)/2;this.quad(n,r,i,n,r,e,l,f,e,l,f,i,0,0,d/h,m/h*1.3),this.quad(t,r,e,t,r,i,l,f,i,l,f,e,0,0,d/h,m/h*1.3);let p=this.layer;u!==null&&(this.layer=u),this.triFace(t+c,r,i-c,n-c,r,i-c,l,f,i-c,1,1),this.triFace(n-c,r,e+c,t+c,r,e+c,l,f,e+c,1,1),this.layer=p}return this}triFace(t,e,n,i,r,a,o,c,h,u=1,f=1){this.grow(3,3);let l=i-t,d=r-e,m=a-n,p=o-t,x=c-e,g=h-n,_=d*g-m*x,v=m*p-l*g,y=l*x-d*p,b=Math.hypot(_,v,y)||1;_/=b,v/=b,y/=b;let S=this.vert(t,e,n,_,v,y,0,0);return this.vert(i,r,a,_,v,y,u,0),this.vert(o,c,h,_,v,y,u/2,f),this.tri(S,S+1,S+2),this}sign(t,e,n,i,r,a,o,c=!1,h=!0){let u=Math.cos(a),f=Math.sin(a),l=u*i/2,d=-f*i/2,m=f*.002,p=u*.002;return this.quad(t-l+m,e,n-d+p,t+l+m,e,n+d+p,t+l+m,e+r,n+d+p,t-l+m,e+r,n-d+p,o.u0,o.v0,o.u1,o.v1),c&&(h?this.quad(t+l-m,e,n+d-p,t-l-m,e,n-d-p,t-l-m,e+r,n-d-p,t+l-m,e+r,n+d-p,o.u0,o.v0,o.u1,o.v1):this.quad(t+l-m,e,n+d-p,t-l-m,e,n-d-p,t-l-m,e+r,n-d-p,t+l-m,e+r,n+d-p,o.u1,o.v0,o.u0,o.v1)),this}wallN(t,e,n,i,r,a,o,c,h,u,f,l,d,m){this.grow(4,6);let p=this.vert(t,r,e,o,0,c,f,l);return this.vert(n,r,i,h,0,u,d,l),this.vert(n,a,i,h,0,u,d,m),this.vert(t,a,e,o,0,c,f,m),this.tri(p,p+1,p+2),this.tri(p,p+2,p+3),this}outlineWalls(t,e,n,i=4,r=!1,a=0){let o=a,c=t.length;for(let h=0;h<c;h++){let u=t[h],f=t[(h+1)%c],l=f.x-u.x,d=f.z-u.z,m=Math.hypot(l,d);if(m<1e-4)continue;let p=u.k>=0&&u.k===f.k,x=-d/m,g=l/m,_=p?u.nx:x,v=p?u.nz:g,y=p?f.nx:x,b=p?f.nz:g;r?this.wallN(f.x,f.z,u.x,u.z,e,n,-y,-b,-_,-v,o/i,e/i,(o+m)/i,n/i):this.wallN(u.x,u.z,f.x,f.z,e,n,_,v,y,b,o/i,e/i,(o+m)/i,n/i),o+=m}return this}outlineCap(t,e,n=4,i=!1){let r=t.length;this.grow(r+1,r*3);let a=0,o=0;for(let u of t)a+=u.x,o+=u.z;a/=r,o/=r;let c=i?-1:1,h=this.vert(a,e,o,0,c,0,a/n,-o/n);for(let u of t)this.vert(u.x,e,u.z,0,c,0,u.x/n,-u.z/n);for(let u=0;u<r;u++){let f=h+1+u,l=h+1+(u+1)%r;i?this.tri(h,l,f):this.tri(h,f,l)}return this}outlineRing(t,e,n,i=4,r=!1,a=n){let o=t.length,c=r?-1:1;this.grow(o*2,o*6);let h=this.n;for(let u=0;u<o;u++)this.vert(t[u].x,n,t[u].z,0,c,0,t[u].x/i,-t[u].z/i),this.vert(e[u].x,a,e[u].z,0,c,0,e[u].x/i,-e[u].z/i);for(let u=0;u<o;u++){let f=(u+1)%o,l=h+u*2,d=l+1,m=h+f*2,p=m+1;r?(this.tri(l,d,m),this.tri(m,d,p)):(this.tri(l,m,d),this.tri(m,p,d))}return this}outlineSlope(t,e,n,i){let r=t.length;for(let a=0;a<r;a++){let o=(a+1)%r,c=t[a],h=t[o],u=e[o],f=e[a];Math.hypot(h.x-c.x,h.z-c.z)<1e-4&&Math.hypot(u.x-f.x,u.z-f.z)<1e-4||this.quad(c.x,n,c.z,h.x,n,h.z,u.x,i,u.z,f.x,i,f.z,0,0,1,.2)}return this}rrBand(t,e,n,i,r,a,o,c,h,u=4,f=0){let l=fi(t,e,n,i,r,a,-f),d=fi(t,e,n,i,r,a,h);return this.outlineWalls(d,o,c,u),this.outlineRing(d,l,c,u),this.outlineRing(d,l,o,u,!0),this}rbox(t,e,n,i,r,a,o=.08,c=2,h=-1,u=!1){o=Math.max(0,Math.min(o,(i-t)*.49,(a-n)*.49)),h<0&&(h=Math.min(o,(r-e)*.4));let f=Ad(this.layer),l=[o,o,o,o],d=Ji(t,n,i,a,l,c),m=r-h;if(this.outlineWalls(d,e,m,f),h>.002){let p=fi(t,n,i,a,l,c,-h);this.outlineSlope(d,p,m,r),this.outlineCap(p,r,f)}else this.outlineCap(d,r,f);return u&&this.outlineCap(d,e,f,!0),this}pipe(t,e,n,i,r,a,o,c=6){let h=i-t,u=r-e,f=a-n,l=Math.hypot(h,u,f)||1e-6,d=h/l,m=u/l,p=f/l,x,g,_;Math.abs(m)<.9?(x=-p,g=0,_=d):(x=1,g=0,_=0);let v=Math.hypot(x,g,_);x/=v,g/=v,_/=v;let y=m*_-p*g,b=p*x-d*_,S=d*g-m*x;this.grow((c+1)*2,c*6);let M=this.n;for(let w=0;w<=c;w++){let A=w/c*Math.PI*2,E=Math.cos(A),R=Math.sin(A),L=x*E+y*R,N=g*E+b*R,P=_*E+S*R;this.vert(t+L*o,e+N*o,n+P*o,L,N,P,w/c,0),this.vert(i+L*o,r+N*o,a+P*o,L,N,P,w/c,l)}for(let w=0;w<c;w++){let A=M+w*2;this.tri(A,A+2,A+1),this.tri(A+1,A+2,A+3)}return this}cable(t,e,n=3){let i=t.length;if(i<2)return this;this.grow(i*(n+1),(i-1)*n*6);let r=this.n,a=0,o=1,c=0;for(let u=0;u<i;u++){let f=t[Math.max(0,u-1)],l=t[Math.min(i-1,u+1)],d=l[0]-f[0],m=l[1]-f[1],p=l[2]-f[2],x=Math.hypot(d,m,p)||1;d/=x,m/=x,p/=x;let g=-p,_=0,v=d,y=Math.hypot(g,v);y<.001&&(g=1,v=0,y=1),g/=y,v/=y;let b=_*p-v*m,S=v*d-g*p,M=g*m-_*d,[w,A,E]=t[u];for(let R=0;R<=n;R++){let L=R/n*Math.PI*2,N=Math.cos(L),P=Math.sin(L),U=g*N+b*P,G=_*N+S*P,O=v*N+M*P;this.vert(w+U*e,A+G*e,E+O*e,U,G,O,R/n,u)}}let h=n+1;for(let u=0;u<i-1;u++)for(let f=0;f<n;f++){let l=r+u*h+f;this.tri(l,l+h,l+1),this.tri(l+1,l+h,l+h+1)}return this}pipeLine(t,e,n=6){for(let i=0;i<t.length-1;i++){let r=t[i],a=t[i+1];this.pipe(r[0],r[1],r[2],a[0],a[1],a[2],e,n),i>0&&this.blob(r[0],r[1],r[2],e*1.05,e*1.05,e*1.05,n,3,0,1)}return this}xcyl(t,e,n,i,r,a=8,o=!0){this.grow((a+1)*2+(o?(a+2)*2:0),a*12);let c=this.n;for(let h=0;h<=a;h++){let u=h/a*Math.PI*2,f=Math.cos(u),l=Math.sin(u);this.vert(t,n+l*r,i+f*r,0,l,f,h/a,0),this.vert(e,n+l*r,i+f*r,0,l,f,h/a,1)}for(let h=0;h<a;h++){let u=c+h*2;this.tri(u,u+1,u+2),this.tri(u+1,u+3,u+2)}if(o)for(let[h,u]of[[t,-1],[e,1]]){let f=this.vert(h,n,i,u,0,0,.5,.5);for(let l=0;l<=a;l++){let d=l/a*Math.PI*2,m=Math.cos(d),p=Math.sin(d);this.vert(h,n+p*r,i+m*r,u,0,0,.5+m*.5,.5+p*.5)}for(let l=0;l<a;l++)u<0?this.tri(f,f+1+l,f+2+l):this.tri(f,f+2+l,f+1+l)}return this}toGeometry(){let t=new Le,e=this.n;return t.setAttribute("position",new We(this.pos.slice(0,e*3),3)),t.setAttribute("normal",new We(this.nrm.slice(0,e*3),3)),t.setAttribute("uv",new We(this.uv.slice(0,e*2),2)),t.setAttribute("color",new We(this.col.slice(0,e*4),4,!0)),t.setAttribute("aData",new We(this.dat.slice(0,e*4),4)),t.setIndex(new We(this.idx.slice(0,this.ni),1)),t.computeBoundingSphere(),t.computeBoundingBox(),t}clear(){this.n=0,this.ni=0,this.reset()}};function Ji(s,t,e,n,i,r=3){let a=[],o=[[s,t,1,1,-Math.PI/2],[s,n,1,-1,-Math.PI],[e,n,-1,-1,-1.5*Math.PI],[e,t,-1,1,-2*Math.PI]];for(let c=0;c<4;c++){let[h,u,f,l,d]=o[c],m=i[c];if(!(m>.01)){a.push({x:h,z:u,nx:0,nz:0,k:-1});continue}let p=h+f*m,x=u+l*m;for(let g=0;g<=r;g++){let _=d-g/r*Math.PI/2,v=Math.cos(_),y=Math.sin(_);a.push({x:p+v*m,z:x+y*m,nx:v,nz:y,k:c})}}return a}function fi(s,t,e,n,i,r,a){let o=i.map(c=>c>.01?Math.max(.012,c+a):0);return Ji(s-a,t-a,e+a,n+a,o,r)}var bc=new Uint8Array(256);for(let s=0;s<256;s++){let t=s/255;bc[s]=Math.round((t<=.04045?t/12.92:Math.pow((t+.055)/1.055,2.4))*255)}function U0(s){return s<0?0:s>255?255:s|0}function Ad(s){let t=Nn[s];return t&&t.tile||4}var Gt=class s{constructor(t,e,n,i=0){this.ox=t,this.oz=e,this.oy=i,this.yaw=n,this.c=Math.round(Math.cos(n)*1e6)/1e6,this.s=Math.round(Math.sin(n)*1e6)/1e6}static forRect(t,e){switch(e){case"s":return Object.assign(new s(t.x0,t.z1,0),{W:t.x1-t.x0,D:t.z1-t.z0});case"n":return Object.assign(new s(t.x1,t.z0,Math.PI),{W:t.x1-t.x0,D:t.z1-t.z0});case"e":return Object.assign(new s(t.x1,t.z1,Math.PI/2),{W:t.z1-t.z0,D:t.x1-t.x0});default:return Object.assign(new s(t.x0,t.z0,-Math.PI/2),{W:t.z1-t.z0,D:t.x1-t.x0})}}wx(t,e){return this.ox+t*this.c+e*this.s}wz(t,e){return this.oz-t*this.s+e*this.c}use(t,e=0){return t.at(this.ox,this.oy+e,this.oz,this.yaw),t}rect(t,e,n,i){let r=this.wx(t,e),a=this.wz(t,e),o=this.wx(n,i),c=this.wz(n,i);return{x0:Math.min(r,o),z0:Math.min(a,c),x1:Math.max(r,o),z1:Math.max(a,c)}}box(t,e,n,i,r,a,o,c=0){let h=this.rect(e,i,r,o);t.box(h.x0,this.oy+n,h.z0,h.x1,this.oy+a,h.z1,c)}ramp(t,e,n,i,r,a,o,c,h=0){let u=this.rect(e,n,i,r),f=c==="+x"?1:c==="-x"?-1:0,l=c==="+z"?1:c==="-z"?-1:0,d=Math.round(f*this.c+l*this.s),m=Math.round(-f*this.s+l*this.c),p=d===1?0:d===-1?1:m===1?2:3;t.ramp(u.x0,this.oy+a,u.z0,u.x1,this.oy+o,u.z1,p,h)}light(t,e,n,i,r,a,o,c,h){t.light(this.wx(e,i),this.oy+n,this.wz(e,i),r,a,o,c,h)}},Xa=class{constructor(){this.pos=[],this.uv=[],this.col=[],this.glow=[],this.idx=[],this.n=0}get empty(){return this.n===0}_v(t,e,n,i,r,a,o,c,h,u,f,l){return this.pos.push(t,e,n),this.uv.push(i,r),this.col.push(a,o,c),this.glow.push(h,u,f,l),this.n++}pool(t,e,n,i,r,a,o,c=!1,h=1,u=1){let f=c?2:0,l=i*h,d=i*u,m=this._v(t-l,e,n+d,0,0,r.r,r.g,r.b,a,o,f,0);this._v(t+l,e,n+d,1,0,r.r,r.g,r.b,a,o,f,0),this._v(t+l,e,n-d,1,1,r.r,r.g,r.b,a,o,f,0),this._v(t-l,e,n-d,0,1,r.r,r.g,r.b,a,o,f,0),this.idx.push(m,m+1,m+2,m,m+2,m+3)}wallPool(t,e,n,i,r,a,o,c,h,u,f=!1){let l=f?2:0,d=-r*a/2,m=i*a/2,p=i*.03,x=r*.03,g=this._v(t-d+p,e-o/2,n-m+x,0,0,c.r,c.g,c.b,h,u,l,0);this._v(t+d+p,e-o/2,n+m+x,1,0,c.r,c.g,c.b,h,u,l,0),this._v(t+d+p,e+o/2,n+m+x,1,1,c.r,c.g,c.b,h,u,l,0),this._v(t-d+p,e+o/2,n-m+x,0,1,c.r,c.g,c.b,h,u,l,0),this.idx.push(g,g+1,g+2,g,g+2,g+3,g,g+2,g+1,g,g+3,g+2)}halo(t,e,n,i,r,a,o,c=!1){let h=this._v(t,e,n,0,0,r.r,r.g,r.b,a,o,c?3:1,i);this._v(t,e,n,1,0,r.r,r.g,r.b,a,o,c?3:1,i),this._v(t,e,n,1,1,r.r,r.g,r.b,a,o,c?3:1,i),this._v(t,e,n,0,1,r.r,r.g,r.b,a,o,c?3:1,i),this.idx.push(h,h+1,h+2,h,h+2,h+3)}toGeometry(){let t=new Le;return t.setAttribute("position",new se(this.pos,3)),t.setAttribute("uv",new se(this.uv,2)),t.setAttribute("color",new se(this.col,3)),t.setAttribute("aGlow",new se(this.glow,4)),t.setIndex(this.idx),t.computeBoundingSphere(),t}},Sc=new ft;function Ct(s){return Sc.set(s).convertSRGBToLinear(),{r:Sc.r,g:Sc.g,b:Sc.b}}var Ya=class{constructor(t,e,n,i){this.mb=t,this.sb=e,this.gb=n,this.rng=i,this.cols=[],this.lights=[],this.spots=[]}spot(t,e,n,i,r,a,o,c="box"){this.spots.push({x:t,y:e,z:n,nx:i,nz:r,w:a,h:o,kind:c})}box(t,e,n,i,r,a,o=0){i-t<.001||a-n<.001||this.cols.push({t:0,x0:t,y0:e,z0:n,x1:i,y1:r,z1:a,m:o})}ramp(t,e,n,i,r,a,o,c=0){this.cols.push({t:1,x0:t,y0:e,z0:n,x1:i,y1:r,z1:a,d:o,m:c})}seg(t,e,n,i,r,a,o=.15,c=0){this.cols.push({t:2,ax:t,az:e,bx:n,bz:i,x0:Math.min(t,n)-o,x1:Math.max(t,n)+o,z0:Math.min(e,i)-o,z1:Math.max(e,i)+o,y0:r,y1:a,r:o,m:c})}light(t,e,n,i,r,a,o,c={}){let h=typeof i=="string"?Ct(i):i;this.lights.push({x:t,y:e,z:n,r:h.r,g:h.g,b:h.b,i:r,range:a,thr:o,always:!!c.always});let u=c.groundY!==void 0?c.groundY:.16;if(c.pool!==0){let f=c.pool||a*.55;this.gb.pool(t+(c.px||0),u+.02,n+(c.pz||0),f,h,(c.poolI||.3)*Math.min(1.6,r/3),o,!!c.always,c.sx||1,c.sz||1)}c.halo!==0&&this.gb.halo(t,e,n,c.halo||.6,h,c.haloI||.7,o,!!c.always)}};var Cr=Ct("#ffcf8f"),F_=Ct("#ffb870"),qa=Ct("#e8f0ff"),O_=Ct("#f4f8ff"),Sw=Ct("#ffb060"),U_=Ct("#ffb0c8"),k_=Ct("#ff7a3c");function Dn(s,t,e,n,i,r){let a=s.mb,o=(s.lampMul||1)*(.85+.3*((Math.round(t*7)*73856093^Math.round(e*7)*19349663)>>>0)/4294967296),c=s.lampTint,h=(u,f,l,d,m,p,x,g)=>s.light(u,f,l,c||d,m*o,p,x,g);if(a.at(t,0,e,n).mat(T.METAL),i==="modern"){a.hex("#8a9096").cyl(0,0,0,.12,.08,7.6,6,1),a.beam(0,7.5,0,0,7.75,1.5,.1,.1),a.mat(T.WHITE,3.5,0,r).hex("#f4f8ff").cbox(0,7.55,1.6,.35,.08,.7),a.mat(T.METAL).hex("#5a6066").cbox(0,7.63,1.6,.42,.1,.8);let u=t+Math.sin(n)*1.6,f=e+Math.cos(n)*1.6;h(u,7.4,f,O_,4,16,r,{pool:6.5,halo:.9,haloI:.5})}else if(i==="classic"){a.hex("#2c2f33").cyl(0,0,0,.14,.09,4.6,8,1),a.cbox(0,0,0,.4,.5,.4),a.beam(-.7,4.5,0,.7,4.5,0,.06,.06);for(let u of[-.7,.7]){a.mat(T.WHITE,3,0,r).hex("#fff1d0").cyl(u,4.05,0,.18,.22,.45,6,1),a.mat(T.METAL).hex("#2c2f33").cyl(u,4.5,0,.26,.04,.18,6,0);let f=t+Math.cos(n)*u,l=e-Math.sin(n)*u;h(f,4.3,l,Cr,2.2,10,r,{pool:4.2,halo:.7})}}else if(i==="shop"){a.hex("#9aa0a6").cyl(0,0,0,.1,.08,5.5,6,1),a.mat(T.WHITE,3.2,0,r).hex("#ffffff").blob(0,5.7,0,.32,.32,.32,6,4,0,3);let u=St.nobori[Math.abs(Math.round(t*3+e*7))%St.nobori.length];s.sb.at(t,0,e,n).mat(0,1.2,0,r),s.sb.white().sign(.45,2.8,0,.6,1.9,Math.PI/2,u,!0),h(t,5.6,e,qa,2.6,12,r,{pool:4.5,halo:.8})}else if(i==="pole"){a.hex("#b9b6ae").beam(0,5.2,0,0,5.4,1,.06,.06),a.mat(T.WHITE,2.6,0,r).hex("#e8f0ff").cbox(0,5.25,1.05,.18,.08,.4);let u=t+Math.sin(n)*1.05,f=e+Math.cos(n)*1.05;h(u,5.2,f,qa,2.2,10,r,{pool:4.5,halo:.55})}else i==="lantern"&&(a.mat(T.WOOD).hex("#6a4a2e").cbox(0,0,0,.16,2.6,.16),a.mat(T.SHOJI,2.4,0,r).hex("#fff2d8").cbox(0,2.6,0,.42,.55,.42),a.mat(T.WOOD).hex("#3a2818").cbox(0,3.15,0,.55,.08,.55),h(t,2.85,e,F_,1.6,8,r,{pool:3.2,halo:.6}));a.reset()}function Ir(s,t,e,n=.5,i=.035){s.reset().mat(T.WHITE).hex("#1b1c1e");let r=6,a=t.x,o=t.y,c=t.z;for(let h=1;h<=r;h++){let u=h/r,f=t.x+(e.x-t.x)*u,l=t.z+(e.z-t.z)*u,d=t.y+(e.y-t.y)*u-n*4*u*(1-u);s.beam(a,o,c,f,d,l,i,i),a=f,o=d,c=l}}function vs(s,t,e,n,i=1){let r=s.mb,a=s.sb,o=s.rng;for(let c=0;c<i;c++){let h=(c-(i-1)/2)*1.05,u=St.vending[Math.floor(o.next()*St.vending.length)],f=o.pick(["#d8262e","#1d5fbf","#efefef","#18a050","#2a2a2a","#f2a01a"]);r.at(t,0,e,n).mat(T.PAINT,0,Qt).hex(f).rbox(h-.5,0,-.8,h+.5,1.83,0,.05,1,.04),r.mat(T.METAL).hex("#2a2a2a").box(h-.47,0,-.78,h+.47,.08,.02,{sides:4}),r.mat(T.WHITE,2.4,ve).hex("#f4f8ff").box(h-.42,1.83,-.6,h+.42,1.9,-.05),a.at(t,0,e,n).mat(0,1.6,ve,0).white().sign(h,.05,.004,.96,1.76,0,u,!1)}r.reset();{let c=Math.sin(n),h=Math.cos(n),u=i*.525+.005;s.spot(t+h*u-c*.4,1,e-c*u-h*.4,h,-c,.7,1.5,"box"),s.spot(t-h*u-c*.4,1,e+c*u-h*.4,-h,c,.7,1.5,"box")}s.light(t+Math.sin(n)*.6,1.2,e+Math.cos(n)*.6,qa,1.6*Math.sqrt(i),6,0,{always:!0,pool:1.6+i*.5,halo:0,poolI:.8,px:Math.sin(n)*.5,pz:Math.cos(n)*.5}),s.box(Math.min(t-.6*i,t+.6*i),0,e-.6*i,t+.6*i,1.9,e+.6*i)}function wc(s,t,e,n,i){s.at(t,e,n,i).mat(T.PAINT).hex("#e4e4de").box(-.4,0,-.28,.4,.6,0),s.mat(T.GRATING).hex("#9a9a96").cyl(.08,.3,.005,.2,.2,.001,8,0),s.mat(T.METAL).hex("#4a4c4e").box(-.36,.06,0,.28,.54,.01,{sides:4,top:!1}),s.reset()}function dn(s,t,e,n,i=1,r=0){let a=s.mb,o=s.rng,c=Math.abs(Math.round(t*13+e*7))+1;if(a.at(t,r,e,o.next()*6.28),n==="bush"){a.mat(T.FOLIAGE,0,qe).hex(o.pick(["#3f6b2e","#4a7a34","#365f28"])).blob(0,.45*i,0,.8*i,.55*i,.8*i,6,4,.2,c),a.reset();return}let h=(n==="pine"?5:n==="cherry"?3.2:5.5)*i;if(a.mat(T.BARK).hex(n==="cherry"?"#4a3430":"#5a4636").cyl(0,0,0,.22*i,.13*i,h,6,0),n==="cherry"){for(let l=0;l<5;l++){let d=l/5*Math.PI*2+o.next(),m=Math.cos(d)*1.8*i,p=Math.sin(d)*1.8*i;a.mat(T.BARK).hex("#4a3430").beam(0,h-.4,0,m,h+.9*i,p,.12*i,.12*i)}let f=["#f6c6d3","#f2b6c8","#f9d6e0","#eeaabf"];a.mat(T.BLOSSOM,0,qe);for(let l=0;l<7;l++){let d=l/7*Math.PI*2+o.next()*.5,m=(l===0?0:o.range(1.3,2.4))*i;a.hex(o.pick(f)).blob(Math.cos(d)*m,h+o.range(.6,1.6)*i,Math.sin(d)*m,o.range(1.3,1.9)*i,o.range(.9,1.3)*i,o.range(1.3,1.9)*i,7,5,.25,c+l)}}else if(n==="pine"){a.mat(T.FOLIAGE,0,qe);for(let u=0;u<4;u++){let f=o.next()*6.28,l=o.range(.5,1.6)*i;a.hex(o.pick(["#2f4a2a","#3a5530","#29402a"])).blob(Math.cos(f)*l,h-.5+u*.7*i,Math.sin(f)*l,1.4*i,.45*i,1.2*i,7,3,.2,c+u)}}else{let u=n==="ginkgo"?["#9cb43c","#a9be48","#8aa634"]:n==="maple"?["#b8462a","#c85a2a","#a33a22"]:["#4c7a34","#58873c","#41692c","#5f8f42"];a.mat(T.FOLIAGE,0,qe);let f=n==="ginkgo";for(let l=0;l<4;l++){let d=o.next()*6.28,m=(l===0?0:o.range(.7,1.3))*i;a.hex(o.pick(u)).blob(Math.cos(d)*m,h+(f?l*.9:o.range(-.3,.8))*i,Math.sin(d)*m,(f?1.3:1.9)*i,(f?1.6:1.5)*i,(f?1.3:1.9)*i,7,5,.22,c+l)}}a.reset(),s.box(t-.25*i,r,e-.25*i,t+.25*i,r+h,e+.25*i)}function Fn(s,t,e,n,i,r=1,a="lantern"){let o=St[a]||St.lantern,c=o[Math.abs(Math.round(t*7+n*3))%o.length];s.sb.at(t,e,n,0).mat(0,2.6,0,i).white(),s.sb.cylUV(0,0,0,.12*r,.24*r,.12*r,.62*r,8,c.u0,c.v0,c.u1,c.v1),s.sb.reset(),s.mb.at(t,e,n,0).mat(T.WHITE).hex("#151515").cyl(0,-.05*r,0,.13*r,.13*r,.06*r,6,3),s.mb.cyl(0,.6*r,0,.13*r,.13*r,.06*r,6,3),s.mb.reset();let h=a==="bonbori"?U_:k_;s.light(t,e+.3*r,n,h,1.2*r,5*r,i,{pool:1.8*r,halo:.55*r,haloI:.9})}function wi(s,t,e,n,i){s.at(t,0,e,n).mat(T.WHITE).hex("#1a1a1a"),s.cyl(-.55,.33,0,.33,.33,.04,8,0),s.cyl(.5,.33,0,.33,.33,.04,8,0),s.hex(i),s.beam(-.55,.35,0,0,.6,0,.05,.05),s.beam(0,.6,0,.5,.35,0,.05,.05),s.beam(0,.6,0,.45,.85,0,.05,.05),s.beam(-.55,.35,0,-.2,.85,0,.05,.05),s.hex("#222").cbox(-.2,.85,0,.25,.06,.12),s.beam(.45,.95,-.25,.45,.95,.25,.04,.04),s.hex("#9a9a9a").cbox(.62,.7,0,.3,.2,.3),s.reset()}function Tc(s,t,e){s.at(t,0,e,0).mat(T.METAL,0,Qt).hex("#c4c8cc").cyl(0,0,0,.11,.11,.85,8,0),s.blob(0,.85,0,.11,.08,.11,8,3,0,1),s.hex("#2a2a2a").cyl(0,.55,0,.115,.115,.05,8,0),s.reset()}function Cd(s,t,e,n){let i=s.mb;i.at(t,0,e,n).mat(T.PAINT).hex("#e86a1a").cyl(0,0,0,.05,.05,2.9,6,1),i.cbox(0,2.75,.05,.1,.1,.12),i.hex("#e86a1a").cyl(0,2.55,.18,.42,.42,.06,10,0),i.mat(T.METAL,0,Qt).hex("#d8e0e8").disc(0,2.58,.25,.36,10,!1),i.reset()}function k0(s,t,e,n){let i=St.nobori[Math.floor(s.rng.next()*St.nobori.length)];s.mb.at(t,0,e,n).mat(T.METAL).hex("#cfd2d4").cyl(0,0,0,.025,.025,2.6,4,1),s.mb.beam(0,2.55,0,.5,2.55,0,.02,.02),s.sb.at(t,0,e,n).mat(0,.25,0,.5).white().sign(.26,.6,0,.5,1.9,0,i,!0,!1),s.mb.reset()}function Qn(s,t,e,n){s.at(t,0,e,n).mat(T.WOOD).hex("#8a6a4a").box(-.9,.42,-.22,.9,.48,.22),s.box(-.9,.5,-.3,.9,.85,-.24),s.mat(T.METAL).hex("#3a3c3e").box(-.8,0,-.2,-.72,.42,.2).box(.72,0,-.2,.8,.42,.2),s.reset()}function Ec(s,t,e,n){s.at(t,0,e,n).mat(T.PAINT),["#2a6bd8","#e0e0e0","#2aa060"].forEach((r,a)=>{s.hex(r).cyl((a-1)*.42,0,0,.18,.2,.85,8,1),s.hex("#222").cyl((a-1)*.42,.85,0,.21,.21,.04,8,1)}),s.reset()}function Pr(s,t,e,n=1,i){s.at(t,0,e,0).mat(T.CONCRETE).hex(i.pick(["#8a5a3a","#6a6a6a","#b8b0a0","#a04a2a"])).cyl(0,0,0,.2*n,.26*n,.38*n,7,1),s.mat(T.FOLIAGE,0,qe).hex(i.pick(["#4a7a34","#3f6b2e","#5a8a3a"])).blob(0,.6*n,0,.32*n,.32*n,.32*n,6,4,.3,Math.round(t*10)),s.reset()}function Id(s,t,e,n,i){let r=St.roadsign[i%St.roadsign.length];s.mb.at(t,0,e,n).mat(T.METAL).hex("#c8cccf").cyl(0,0,0,.04,.04,2.9,5,1),s.sb.at(t,0,e,n).mat(0,.15,0,1).white().sign(0,2.25,.05,.62,.62,0,r,!0,!1),s.mb.reset()}function Pd(s,t,e,n,i){s.reset().mat(T.PAINT).hex("#e8e8e2");let r=Math.hypot(n-t,i-e),a=Math.max(1,Math.round(r/2));for(let o=0;o<=a;o++){let c=o/a;s.at(t+(n-t)*c,0,e+(i-e)*c,0).cyl(0,0,0,.04,.04,.8,5,1)}s.reset(),s.beam(t,.75,e,n,.75,i,.05,.08),s.beam(t,.45,e,n,.45,i,.05,.08),s.mat(T.WHITE,.6,Qt,.6).hex("#ffb020");for(let o=0;o<=a;o+=2){let c=o/a;s.at(t+(n-t)*c,0,e+(i-e)*c,Math.atan2(n-t,i-e)).box(-.06,.82,-.03,.06,.9,.03)}s.reset()}function Ld(s,t,e,n){let i=s.mb;i.at(t,0,e,n).mat(T.PAINT).hex("#e0e0dc").box(-.5,0,-.5,.5,.15,.5),i.mat(T.WHITE_GLOSS,0,Qt).hex("#a8c8c0").box(-.48,.15,-.48,.48,2.2,.48,{top:!1}),i.mat(T.PAINT).hex("#2a8a5a").box(-.52,2.2,-.52,.52,2.4,.52),i.mat(T.WHITE,2,0,.3).hex("#ffffff").box(-.3,2.2,-.3,.3,2.22,.3,{top:!1,bottom:!0}),i.mat(T.PAINT).hex("#3aa86a").box(-.2,1,-.45,.2,1.5,-.3),i.reset();{let r=Math.sin(n),a=Math.cos(n);s.spot(t-r*.53,2.3,e-a*.53,-r,-a,.9,.16,"box")}s.box(t-.52,0,e-.52,t+.52,2.4,e+.52)}function zd(s,t,e,n){s.at(t,0,e,n).mat(T.PAINT).hex("#d0201e").cyl(0,0,0,.08,.08,.7,6,1),s.box(-.25,.7,-.22,.25,1.35,.22),s.hex("#111").box(-.15,1.15,.22,.15,1.2,.23,{sides:4}),s.reset()}function Nd(s,t,e,n){let i=s.mb,r=s.sb,a=Math.sin(n),o=Math.cos(n);i.at(t,0,e,n).mat(T.METAL).hex("#4a5056");for(let _ of[-2.1,2.1])for(let v of[-.75,.72])i.box(_-.04,0,v-.04,_+.04,2.45,v+.04);i.mat(T.WHITE_GLOSS,0,Qt).hex("#a8c4d0").box(-2.06,.12,.7,2.06,2.35,.74),i.box(2.08,.12,-.4,2.12,2.35,.7),i.mat(T.WHITE_GLOSS,0,Qt).hex("#c0d4dc").box(-2.3,2.45,-1.05,2.3,2.5,.92),i.mat(T.METAL).hex("#3a3e44").box(-2.3,2.42,-1.08,2.3,2.52,-1).box(-2.3,2.42,.86,2.3,2.52,.94),i.mat(T.WHITE,2.2,0,.15).hex("#f4f8ff").box(-1.6,2.4,-.25,1.6,2.42,-.1,{sides:0,top:!1,bottom:!0}),i.mat(T.METAL).hex("#2a2e34").box(-2.22,.05,-.35,-2.02,2.3,.74),i.mat(T.WHITE,1.4,ve,0).hex("#ffb030").box(1.2,2.06,-.82,1.9,2.34,-.78),i.mat(T.METAL).hex("#1a1a1a").box(1.18,2.04,-.78,1.92,2.36,-.74),i.reset();let c=St.poster[Math.floor(Math.abs(t*3+e*7))%St.poster.length];r.reset().mat(0,1.3,ve,0).white();let h=(_,v)=>[t+_*o+v*a,e-_*a+v*o];{let[_,v]=h(-2.23,.2);r.sign(_,.25,v,.95,1.9,n-Math.PI/2,c,!1)}{let[_,v]=h(-2.01,.2);r.sign(_,.25,v,.95,1.9,n+Math.PI/2,c,!1)}r.reset(),Qn(i,t+a*.35,e+o*.35,n+Math.PI),i.at(t,0,e,n).mat(T.METAL).hex("#c8ccce").cyl(2.7,0,-.6,.05,.05,2.7,6,1),i.mat(T.PAINT).hex("#2a6ad8").cyl(2.7,2.35,-.6,.3,.3,.05,10,0),i.mat(T.WHITE,1.2,0,.2).hex("#f0f4f8").box(2.6,1.3,-.66,2.8,2,-.54),i.reset(),s.light(t-a*.2,2.35,e-o*.2,qa,1.3,6,.15,{pool:2.8,halo:0}),s.light(t+-2.4*o,1.2,e- -2.4*a,qa,.8,4,0,{always:!0,pool:1.4,halo:0,poolI:.5});let[u,f]=h(-2.1,.72),[l,d]=h(2.1,.72);s.seg(u,f,l,d,0,2.4,.06);let[m,p]=h(-2.12,-.35),[x,g]=h(-2.12,.74);s.seg(m,p,x,g,0,2.4,.12)}function B0(s,t,e){s.at(t,0,e,0).mat(T.PAINT).hex("#ff5a1a").cyl(0,0,0,.18,.03,.7,6,0),s.hex("#f0f0f0").cyl(0,.3,0,.115,.09,.12,6,0),s.hex("#222").box(-.22,0,-.22,.22,.04,.22),s.reset()}var Ac="#1c242c",Dd="#161616",B_=["#f2f2f0","#f2f2f0","#1a1a1c","#9aa0a6","#c8c8cc","#2a3a5a","#7a1a1a","#e8e0d0","#3a4a3a","#5a5e64","#b8a888"],H_=["#f2f2f0","#e8d8b0","#c8dce0","#f0c0c8","#9aa0a6","#1a1a1c","#d8e4c0","#f2f2f0"],G_=[["#1a1a1c","#e8c020"],["#f0c020","#1a1a1c"],["#2a7a4a","#f0f0e8"],["#e86a1a","#f0f0e8"],["#1a2a5a","#e8e8e0"]];function Rc(s,t,e,n,i=.31,r=.2){s.mat(T.WHITE).hex(Dd);for(let a of[e,n])s.xcyl(-t-.005,-t+r,i,a,i,8),s.xcyl(t-r,t+.005,i,a,i,8);s.mat(T.METAL,0,Qt).hex("#a8acb0");for(let a of[e,n])s.xcyl(-t-.012,-t-.004,i,a,i*.55,6),s.xcyl(t+.004,t+.012,i,a,i*.55,6)}function Cc(s,t,e,n,i,r){s.mat(T.WHITE_GLOSS,0,Qt).hex("#e8ecf0"),s.box(-t+.08,i,e-.04,-t+.38,i+.1,e+.005,{sides:14}),s.box(t-.38,i,e-.04,t-.08,i+.1,e+.005,{sides:14}),s.hex("#b01818"),s.box(-t+.06,r,n-.005,-t+.3,r+.16,n+.04,{sides:11}),s.box(t-.3,r,n-.005,t-.06,r+.16,n+.04,{sides:11})}function Ic(s,t,e,n,i){s.mat(T.WHITE).hex(i?"#f0d020":"#f4f4ee"),s.box(-.17,n,t-.01,.17,n+.17,t+.012,{sides:4}),s.box(-.17,n+.1,e-.012,.17,n+.27,e+.01,{sides:1})}function $i(s,t,e,n,i,r,a=!0){let o=s.mb;o.at(t,0,e,n);let c,h,u;if(i==="kei"){c=.74,h=1.7,u=1.75;let f=r.pick(H_);o.mat(T.PAINT,0,Qt).hex(f),o.rbox(-c,.28,-h,c,.98,h,.22,2,.08),o.mat(T.WHITE_GLOSS,0,Qt).hex(Ac).rbox(-c+.02,.98,-h+.06,c-.02,1.5,h-.25,.18,2,.04),o.mat(T.PAINT,0,Qt).hex(f).rbox(-c+.03,1.5,-h+.08,c-.03,u,h-.4,.17,2,.08),o.hex("#2a2a2a").rbox(-c+.02,.24,h-.18,c-.02,.5,h+.03,.12,1,.04),Rc(o,c,h-.5,-h+.45,.28,.17),Cc(o,c,h-.05,-h,.75,.75),Ic(o,h+.03,-h,.3,!0)}else if(i==="van"){c=.85,h=2.35,u=1.98;let f=r.chance(.75)?"#f2f2f0":r.pick(["#9aa0a6","#1a1a1c","#c8c0a8"]);if(o.mat(T.PAINT,0,Qt).hex(f),o.rbox(-c,.32,-h,c,u,h,.2,2,.12),o.mat(T.WHITE_GLOSS,0,Qt).hex(Ac),o.box(-c-.012,1.2,.3,c+.012,1.78,2.05,{sides:10,top:!1}),o.box(-c+.12,1.12,h-.02,c-.12,1.82,h+.012,{sides:4,top:!1}),o.box(-c-.012,1.25,-1.9,c+.012,1.7,-.2,{sides:10,top:!1}),o.mat(T.PAINT).hex("#2a2a2a").rbox(-c+.02,.26,h-.15,c-.02,.55,h+.06,.12,1,.04),Rc(o,c,h-.65,-h+.7,.32,.2),Cc(o,c,h,-h,.75,.8),Ic(o,h+.06,-h,.32,!1),r.chance(.3)){o.mat(T.METAL).hex("#3a3c3e");for(let l of[-1.5,0,1.5])o.box(-c+.1,u,l-.03,c-.1,u+.08,l+.03)}}else if(i==="truck"){c=.74,h=1.7,u=1.8;let f=r.chance(.85)?"#f2f2f0":"#c8c8cc";if(o.mat(T.PAINT,0,Qt).hex(f),o.rbox(-c,.3,.55,c,1.05,h,.16,2,.06),o.mat(T.WHITE_GLOSS,0,Qt).hex(Ac).rbox(-c+.02,1.05,.6,c-.02,1.52,h-.12,.14,2,.04),o.mat(T.PAINT,0,Qt).hex(f).rbox(-c+.03,1.52,.62,c-.03,u,h-.25,.14,2,.06),o.mat(T.METAL).hex("#3a3c3e").box(-c+.05,.4,-h,c-.05,.6,.55),o.mat(T.PAINT).hex(f).box(-c,.6,-h,c,.68,.5),o.box(-c,.68,-h,-c+.04,.98,.5).box(c-.04,.68,-h,c,.98,.5),o.box(-c,.68,-h,c,.98,-h+.04).box(-c,.68,.46,c,1.3,.5),r.chance(.6)){o.mat(T.PAINT).hex(r.pick(["#2a6ad8","#e8c020","#3a8a4a","#c83030"]));for(let l=0;l<r.int(1,4);l++)o.box(-.6+l%2*.62,.68,-1.5+Math.floor(l/2)*.7,-.05+l%2*.62,1,-.9+Math.floor(l/2)*.7)}else r.chance(.5)&&o.mat(T.PAINT).hex("#3a5a8a").blob(0,.85,-.6,.7,.3,1,6,3,.2,7);Rc(o,c,h-.45,-h+.5,.27,.17),Cc(o,c,h,-h,.72,.62),Ic(o,h,-h,.32,!0)}else{c=.86,h=i==="wagon"?2.3:2.25,u=1.45;let f=i==="taxi",l=f?r.pick(G_):null,d=f?l[0]:r.pick(B_);o.mat(T.PAINT,0,Qt).hex(d),o.rbox(-c,.3,-h,c,.92,h,.3,2,.14),f&&o.hex(l[1]).box(-c-.006,.7,-h+.5,c+.006,.78,h-.6,{sides:10,top:!1});let m=i==="wagon"?-h+.15:-1.25;o.mat(T.WHITE_GLOSS,0,Qt).hex(Ac).rbox(-c+.06,.92,m,c-.06,1.3,.95,.24,2,.06),o.mat(T.PAINT,0,Qt).hex(d).rbox(-c+.1,1.3,m+.12,c-.1,u,.75,.22,2,.08),o.hex("#2a2a2a").rbox(-c+.02,.26,h-.12,c-.02,.5,h+.04,.14,1,.04),o.rbox(-c+.02,.26,-h-.04,c-.02,.5,-h+.12,.14,1,.04),o.hex(d).box(-c-.12,.95,.75,-c,1.08,.85).box(c,.95,.75,c+.12,1.08,.85),Rc(o,c,h-.75,-h+.75,.31,.2),Cc(o,c,h,-h,.66,.7),Ic(o,h+.04,-h-.04,.3,!1),f&&(o.mat(T.WHITE,1.6,0,.05+r.next()*.2).hex("#fff0c8").rbox(-.22,u,-.15,.22,u+.16,.1,.05,1,.03),o.mat(T.WHITE,2.2,ve).hex(r.chance(.6)?"#ff3020":"#30d040").box(.25,.98,.86,.5,1.06,.88))}if(o.reset(),a){let f=Math.abs(Math.cos(n)),l=Math.abs(Math.sin(n)),d=c*f+h*l,m=c*l+h*f;s.box(t-d,0,e-m,t+d,Math.min(u,1.6),e+m)}}function H0(s,t){let e=s.next();return t==="residential"||t==="oldtown"?e<.4?"kei":e<.6?"sedan":e<.75?"wagon":e<.88?"van":"truck":t==="harbor"?e<.35?"truck":e<.7?"van":"sedan":e<.3?"kei":e<.65?"sedan":e<.78?"wagon":e<.92?"van":"truck"}function Ka(s,t,e,n,i){let r=s.mb,a=i.pick(["#f2f2f0","#1a1a1c","#c83030","#2a5ab8","#e8c8a0","#8ab8c8","#3a6a3a"]);r.at(t,0,e,n),r.mat(T.WHITE).hex(Dd).xcyl(-.05,.05,.22,.6,.22,7).xcyl(-.05,.05,.22,-.55,.22,7),r.mat(T.PAINT,0,Qt).hex(a),r.rbox(-.18,.28,-.75,.18,.62,-.05,.1,2,.06),r.rbox(-.15,.22,-.1,.15,.32,.45,.06,1,.02),r.rbox(-.2,.3,.42,.2,.95,.62,.08,2,.04),r.hex("#2a2a2a").rbox(-.16,.62,-.7,.16,.72,-.1,.07,2,.03),r.mat(T.METAL).hex("#3a3c3e").pipe(0,.95,.55,0,1.08,.5,.025,4),r.pipe(-.32,1.08,.5,.32,1.08,.5,.018,4),r.mat(T.WHITE_GLOSS,0,Qt).hex("#e8ecf0").box(-.07,.98,.6,.07,1.06,.66),i.chance(.5)&&r.mat(T.PAINT).hex("#2a2a2a").box(-.2,.72,-.78,.2,1,-.42),r.reset(),s.box(t-.45,0,e-.45,t+.45,1,e+.45)}var Rw=Ct("#fff0c8");var Fd=Ct("#ff3a20"),W_=Ct("#fff0d8");function Od(s,t,e,n){let i=s.mb;i.at(t,0,e,n).mat(T.PAINT,0,Qt).hex("#d42020"),i.cyl(0,0,0,.16,.16,.08,8,1),i.cyl(0,.08,0,.12,.12,.5,8,0),i.blob(0,.58,0,.13,.1,.13,8,3,0,1),i.cyl(0,.66,0,.035,.035,.06,5,1),i.xcyl(-.24,-.1,.42,0,.055,6).xcyl(.1,.24,.42,0,.055,6),i.mat(T.METAL).hex("#c8c8c0").xcyl(-.27,-.24,.42,0,.065,6).xcyl(.24,.27,.42,0,.065,6),i.mat(T.METAL).hex("#c8ccce").cyl(.55,0,-.1,.03,.03,2.4,5,1),i.mat(T.PAINT).hex("#d82020").rbox(.33,1.95,-.08,.77,2.4,-.04,.05,1,.01),i.mat(T.WHITE).hex("#f4f4f0").box(.37,2.12,-.04,.73,2.2,-.035,{sides:4,top:!1}),i.reset(),s.box(t-.2,0,e-.2,t+.2,.7,e+.2)}function Ud(s,t,e,n,i){let r=s.mb,a=i.range(.7,1.1),o=i.range(1,1.4),c=i.range(.35,.5);r.at(t,0,e,n).mat(T.CONCRETE).hex("#a8a49c").box(-a/2-.05,0,-c/2-.05,a/2+.05,.12,c/2+.05),r.mat(T.PAINT).hex(i.pick(["#9aa49a","#b8bab4","#8a9a8a","#c4c0b0"])),r.rbox(-a/2,.12,-c/2,a/2,.12+o,c/2,.06,2,.04),r.mat(T.GRATING).hex("#7a7c78").box(-a/2+.08,.25,c/2,a/2-.08,.4,c/2+.005,{sides:4,top:!1}),r.mat(T.METAL).hex("#5a5c5a").box(a/2-.12,.6,c/2,a/2-.08,.8,c/2+.02),r.mat(T.WHITE).hex("#f0f0e8").box(-a/2+.1,o-.1,c/2,-a/2+.4,o-.02,c/2+.004,{sides:4,top:!1}),r.reset();let h=Math.sin(n),u=Math.cos(n);s.spot(t+h*(c/2+.01),.12+o*.55,e+u*(c/2+.01),h,u,a*.9,o*.75,"box"),s.spot(t+u*(a/2+.01),.12+o*.55,e-h*(a/2+.01),u,-h,c*.9,o*.75,"box"),s.spot(t-u*(a/2+.01),.12+o*.55,e+h*(a/2+.01),-u,h,c*.9,o*.75,"box"),s.box(t-Math.max(a,c)/2,0,e-Math.max(a,c)/2,t+Math.max(a,c)/2,o+.12,e+Math.max(a,c)/2)}function kd(s,t,e,n,i){let r=s.mb;if(r.at(t,0,e,n),i.chance(.5)){let a=i.int(3,8);for(let o=0;o<a;o++){let c=i.range(-.6,.6),h=i.range(-.35,.35);r.mat(T.WHITE_GLOSS,0,Qt).hex(i.pick(["#e8ecee","#dfe6ea","#f0f0e8","#c8d8e8"])),r.blob(c,.22,h,.26,.24,.24,6,4,.25,o+3)}r.mat(T.NETTING).hex(i.chance(.7)?"#3a8a4a":"#e8c020").blob(0,.15,0,.95,.42,.6,7,4,.12,9)}else r.mat(T.CHAINLINK).hex("#c8d0c8").box(-.8,.02,-.45,.8,.95,.45),r.mat(T.METAL).hex("#3a7a4a").box(-.82,.95,-.47,.82,1,.47),r.box(-.82,0,-.47,-.78,.95,-.43).box(.78,0,-.47,.82,.95,-.43),r.box(-.82,0,.43,-.78,.95,.47).box(.78,0,.43,.82,.95,.47);r.mat(T.METAL).hex("#c8ccce").cyl(.95,0,0,.025,.025,1.3,4,1),r.mat(T.WHITE).hex("#f2f0e8").box(.7,1,-.01,1.2,1.35,.01),r.mat(T.PAINT).hex("#2a8a4a").box(.7,1.28,-.012,1.2,1.35,.012),r.reset(),s.box(t-.85,0,e-.85,t+.85,.9,e+.85)}function Bd(s,t,e,n,i){let r=s.mb;r.at(t,0,e,n).mat(T.STONE_PATH).hex("#8a8680").box(-.55,0,-.45,.55,.35,.45),r.mat(T.WOOD).hex("#6a4a2e"),r.box(-.45,.35,-.38,-.4,1.35,-.33).box(.4,.35,-.38,.45,1.35,-.33),r.box(-.45,.35,.33,-.4,1.35,.38).box(.4,.35,.33,.45,1.35,.38),r.box(-.45,.35,-.38,.45,1.25,-.33),r.mat(T.ROOF_TILE_GREY).hex("#ffffff").gableRoof(-.6,-.55,.6,.55,1.35,.35,!1,.12,1);let a=i.int(1,3);for(let o=0;o<a;o++){let c=(o-(a-1)/2)*.24;r.mat(T.CONCRETE).hex("#9a968c").cyl(c,.35,0,.08,.07,.32,6,1),r.blob(c,.75,0,.065,.075,.065,6,3,0,o+1),r.mat(T.PAINT).hex("#c82020").cyl(c,.52,0,.095,.08,.14,6,0)}r.mat(T.WHITE).hex("#f0f0e8").cyl(-.3,.35,.25,.04,.04,.06,6,1),r.mat(T.FOLIAGE,0,qe).hex("#e8c040").blob(.32,.5,.25,.08,.1,.08,4,3,.3,4),r.reset(),Fn(s,t+Math.cos(n)*.32+Math.sin(n)*.25,1.05,e-Math.sin(n)*.32+Math.cos(n)*.25,.1,.35),s.box(t-.55,0,e-.55,t+.55,1.5,e+.55)}function Hd(s,t,e,n,i,r){let a=s.mb;a.at(t,0,e,n).mat(T.CONCRETE).hex(r.pick(["#b8b4ac","#a09c94","#c8c0b0"])),a.rbox(-i/2,0,-.45,i/2,.55,.45,.18,3,.05),a.mat(T.DIRT).hex("#5a4a3a").box(-i/2+.1,.5,-.35,i/2-.1,.53,.35,{sides:0}),a.mat(T.FOLIAGE,0,qe);for(let h=-i/2+.4;h<i/2-.3;h+=.55)a.hex(r.pick(["#3f6b2e","#4a7a34","#5a8a3a","#355a28"])).blob(h,.75,0,.36,.3,.34,6,4,.3,Math.round(h*13+t)),r.chance(.2)&&a.hex(r.pick(["#e85a8a","#f4e04a","#f0f0f0"])).blob(h+.1,.95,.1,.1,.1,.1,4,2,.2,2);a.reset();let o=Math.abs(Math.cos(n)),c=Math.abs(Math.sin(n));s.box(t-i/2*o-.45*c,0,e-i/2*c-.45*o,t+i/2*o+.45*c,.6,e+i/2*c+.45*o)}function Gd(s,t,e,n,i){let r=s.mb;r.at(t,0,e,n).mat(T.METAL).hex("#4a5a4a"),r.box(-.95,0,-.04,-.89,1.9,.04).box(.89,0,-.04,.95,1.9,.04),r.mat(T.WOOD).hex("#8a7050").box(-.9,.8,-.03,.9,1.85,.03),r.mat(T.METAL).hex("#3a4a3a").box(-1.05,1.88,-.22,1.05,1.95,.22);for(let a=0;a<i.int(3,6);a++){let o=i.range(-.75,.6),c=i.range(.9,1.5);r.mat(T.WHITE).hex(i.pick(["#f4f2ea","#fff8c8","#e8f0f8","#ffe0e0","#e0f4e0"])).box(o,c,.03,o+i.range(.2,.32),c+i.range(.25,.32),.035+a*.001,{sides:4,top:!1})}r.reset(),s.box(t-.6,0,e-.6,t+.6,1.95,e+.6)}function Wd(s,t,e,n,i,r){let a=s.mb;a.at(t,0,e,n).mat(T.METAL).hex("#8a9096");let o=i*.6;a.box(-o/2,0,-.05,o/2,.08,.05);for(let u=0;u<i;u++)a.box(-o/2+.3+u*.6-.02,.08,-.25,-o/2+.3+u*.6+.02,.3,.25);a.reset();let c=Math.cos(n),h=Math.sin(n);for(let u=0;u<i;u++){if(!r.chance(.75))continue;let f=-o/2+.3+u*.6;wi(a,t+c*f,e-h*f,n+Math.PI/2+r.range(-.08,.08),r.pick(["#c0c4c8","#2a2a2a","#c83030","#3050a0","#e8e8e0","#e8c020"]))}}function Vd(s,t,e,n,i=0){let r=s.mb;r.at(t,0,e,n).mat(T.PAINT).hex("#f0f0ea"),r.box(-.62,0,-.18,-.55,.85,.18).box(.55,0,-.18,.62,.85,.18);for(let a=0;a<6;a++)r.hex(a%2?"#1a1a1a":"#f0c020").box(-.6+a*.2,.62,-.02,-.4+a*.2,.8,.02);r.mat(T.WHITE,2.6,ve).hex("#ff4020").blob(.58,.95,0,.06,.06,.06,5,3,0,1),r.reset(),s.gb.halo(t+Math.cos(n)*.58,.95,e-Math.sin(n)*.58,.35,Fd,.8,i,!0),s.box(t-.6,0,e-.6,t+.6,.9,e+.6)}function Xd(s,t,e,n,i){let r=Math.cos(n),a=Math.sin(n),o=(m,p)=>[t+r*m+a*p,e-a*m+r*p];for(let m=-4;m<=4;m+=1.6){let[p,x]=o(m,0);B0(s.mb,p,x)}for(let m of[-4.8,4.8]){let[p,x]=o(m,.9);Vd(s,p,x,n+Math.PI/2,.02)}s.mb.reset().mat(T.ASPHALT).hex("#3a3a3c");let[c,h]=o(0,1);s.mb.at(c,0,h,n).box(-3,.005,-.7,3,.02,.7,{sides:0}),s.mb.reset();let[u,f]=o(i.range(-1.5,1.5),1.2);$i(s,u,f,n+Math.PI/2,"truck",i);let[l,d]=o(3.2,1.9);s.mb.at(l,0,d,0).mat(T.METAL).hex("#e8c020"),s.mb.beam(0,0,-.3,0,2.2,0,.04,.04).beam(.26,0,.15,0,2.2,0,.04,.04).beam(-.26,0,.15,0,2.2,0,.04,.04),s.mb.mat(T.WHITE,3,0,0).hex("#fff4e0").box(-.25,2.2,-.1,.25,2.45,.1),s.mb.reset(),s.light(l,2.3,d,W_,2.2,10,0,{pool:4,halo:.6}),s.box(l-.3,0,d-.3,l+.3,2.4,d+.3)}function Yd(s,t,e,n){let i=s.mb,r=e.W,a=e.D;i.reset().mat(T.DIRT,0,1).hex("#ffffff").flat(t.x0,t.z0,t.x1,t.z1,.03,4);let o=r/2-2.2,c=r/2+2.2,h=(p,x,g,_)=>{e.use(i).mat(T.PAINT).hex("#ecece6").box(Math.min(p,g),0,Math.min(x,_),Math.max(p,g),2.8,Math.max(x,_)),i.hex("#2a8a4a").box(Math.min(p,g)-.005,2.3,Math.min(x,_)-.005,Math.max(p,g)+.005,2.5,Math.max(x,_)+.005,{top:!1}),e.box(s,Math.min(p,g),0,Math.min(x,_),Math.max(p,g),2.8,Math.max(x,_))};h(.1,-.15,o,-.05),h(c,-.15,r-.1,-.05),h(.1,-a+.1,r-.1,-a+.2),h(.1,-a+.1,.2,-.05),h(r-.2,-a+.1,r-.1,-.05),e.use(i).mat(T.CHAINLINK).hex("#d8dcd8").box(o,.05,-.12,o+2.2,2.4,-.08),e.box(s,o,0,-.12,o+2.2,2.4,-.08);let u=1.2,f=Math.min(r-1.2,u+n.range(5,9)),l=-a+1.2,d=Math.min(-2.5,l+n.range(4,7)),m=n.range(9,16);if(f-u>2&&d-l>2){e.use(i).mat(T.CONCRETE).hex("#9a968e").box(u+.6,0,l+.6,f-.6,m*n.range(.4,.8),d-.6),i.mat(T.NETTING).hex(n.chance(.5)?"#ffffff":"#a8c8a0"),i.box(u,.3,l,f,m,d,{top:!1}),i.mat(T.METAL).hex("#8a8e92");for(let p of[u-.04,f])for(let x of[l-.04,d])i.box(p,0,x,p+.05,m+1,x+.05);for(let p=1.8;p<m;p+=1.8)i.box(u-.05,p,d,f+.05,p+.05,d+.05).box(u-.05,p,l-.05,f+.05,p+.05,l);e.box(s,u,0,l,f,m,d),e.use(i).mat(T.WHITE,2.6,ve).hex("#ff3020").box(f-.15,m+1,d-.1,f+.05,m+1.15,d+.1),e.light(s,f,m+1.1,d,Fd,.6,4,0,{always:!0,pool:0,halo:.5,haloI:.8})}r>9&&(e.use(i).mat(T.CORRUGATED).hex("#e8e8e0").box(r-4.4,0,-4.2,r-.6,2.5,-2),i.mat(T.WHITE_GLOSS,0,Qt).hex("#506070").box(r-3.8,1.2,-2,r-2.6,1.9,-1.99,{sides:4}),e.box(s,r-4.4,0,-4.2,r-.6,2.5,-2),e.use(i).mat(T.PAINT).hex("#3a7ad8").box(.7,0,-2.4,1.6,2.3,-1.5),e.box(s,.7,0,-2.4,1.6,2.3,-1.5)),i.reset();for(let p=0;p<3;p++)B0(i,e.wx(o+.6+p*1.4,.6),e.wz(o+.6+p*1.4,.6));Vd(s,e.wx(c+.8,.5),e.wz(c+.8,.5),e.yaw,.02),e.use(i).mat(T.WHITE).hex("#f4f4f0").box(1,1,-.04,2.2,2.2,0),i.mat(T.PAINT).hex("#2a8a4a").box(1,2,-.002,2.2,2.2,.004,{sides:4}),i.reset()}function qd(s,t,e,n){let i=s.mb;i.at(t,0,e,n).mat(T.PAINT).hex("#b8bcb8").rbox(-.28,1.6,.12,.28,2.5,.48,.03,1,.02),i.mat(T.METAL).hex("#7a7e7a").box(-.2,1.75,.1,.2,1.8,.14).box(-.2,2.3,.1,.2,2.35,.14),i.box(.22,1.9,.48,.25,2.1,.5),i.mat(T.WHITE).hex("#f0f0e8").box(-.2,2.32,.48,.05,2.42,.485,{sides:4,top:!1}),i.reset();let r=Math.sin(n),a=Math.cos(n);s.spot(t+r*.49,2.05,e+a*.49,r,a,.5,.8,"box")}function Kd(s,t,e,n="#f06a1a"){s.at(t,0,e,0).mat(T.PAINT).hex("#2a2a2a").cyl(0,0,0,.13,.13,.05,6,1),s.hex(n).cyl(0,.05,0,.04,.035,.75,6,1),s.mat(T.WHITE,0,Qt).hex("#f4f4f4").cyl(0,.55,0,.042,.042,.05,6,0).cyl(0,.66,0,.04,.04,.05,6,0),s.reset()}function Zd(s,t,e,n,i){let r=s.mb;r.at(t,0,e,n).mat(T.METAL).hex("#8a9096").cyl(0,0,0,.05,.05,1,6,1),r.mat(T.PAINT,0,Qt).hex(i.pick(["#e8e8e4","#d8d4c8","#3a6ab0"])).rbox(-.14,1,-.1,.14,1.42,.1,.03,1,.02),r.mat(T.WHITE,1.2,0,.3).hex("#9ad8ff").box(-.08,1.26,.1,.08,1.35,.105,{sides:4,top:!1}),r.mat(T.PAINT).hex("#2a2a2a").box(-.06,1.1,.1,.06,1.16,.11),r.mat(T.PAINT).hex("#d82020").box(-.1,1.42,-.04,.1,1.5,.04),r.reset(),s.box(t-.15,0,e-.15,t+.15,1.45,e+.15)}var V_={tower:[.5,1.2,4],office:[.35,.9,4],dept:[.4,.9,4],commercial:[.2,.5,2],pencil:[.12,.3,2],hotel:[.15,.35,2],konbini:[.25,.35,2],apartment:[.08,.14,2],apaato:[.05,.09,2],izakaya:[.05,.1,2],house:[.05,.08,2],warehouse:[.03,.06,2]};function Jd(s,t){let e=V_[s.type];if(!e)return;let n=s.lot.touch||{},i=s.lot.corner?n.n&&n.w?0:n.w&&n.s?1:n.s&&n.e?2:n.e&&n.n?3:-1:-1,r=i>=0&&((s.type==="office"||s.type==="dept")&&t.chance(.6)||s.type==="commercial"&&t.chance(.4));for(let o of s.shells){if(o.pitched)continue;let c=o.x1-o.x0,h=o.z1-o.z0,u=t.range(e[0],e[1]),f=e[2];s.type==="tower"&&o.y0>1&&t.chance(.45)&&(u=Math.min(7,Math.min(c,h)*t.range(.12,.25)),f=8);let l=[u,u,u,u];r&&o.y0<1&&(l[i]=Xt(Math.min(c,h)*.28,2.2,6),f=8);let d=[[o.x0,o.z0],[o.x0,o.z1],[o.x1,o.z1],[o.x1,o.z0]];for(let p=0;p<4;p++)for(let x of s.shells)x===o||x.y0>=o.y1-.01||x.y1<=o.y0+.01||d[p][0]>x.x0-.06&&d[p][0]<x.x1+.06&&d[p][1]>x.z0-.06&&d[p][1]<x.z1+.06&&(l[p]=0);let m=Math.min(c,h)*.45;for(let p=0;p<4;p++)l[p]=Math.min(l[p],m);l.every(p=>p<.01)||(o.rc=l,o.seg=f)}let a=s.shells[0];if(a&&a.rc&&s.F){let o={n:[0,3],s:[1,2],e:[2,3],w:[0,1]}[s.front],c=Math.max(a.rc[o[0]],a.rc[o[1]]);for(let h of s.farSigns)h.kind==="vsign"&&(h.x=Xt(h.x,c+.5,s.F.W-c-.5))}}function X_(s,t,e){if(!s||t<.05)return null;let n={f:s};if(s.g>=0&&s.gh>0){let r=Nn[s.g],a=Math.max(1,Math.round(t/4));n.g=!0,n.gTop=Math.min(e.y1,e.y0+s.gh),n.ug1=a/(r.bays||1)}let i=Nn[s.L];if(n.meta=i,i.bays){let r=Math.max(1,Math.round(t/s.bay));n.bays=!0,n.nb=r,n.uu1=r/i.bays,n.vs=1/(s.fh*i.floors)}else n.t=i.tile||4,n.uu1=t/n.t;return n.ugpm=n.g?n.ug1/t:0,n.uupm=n.uu1/t,n}function W0(s){let[t,e,n,i]=s.rc||[0,0,0,0],{x0:r,z0:a,x1:o,z1:c}=s,h=[{k:"n",f:s.f.n,ax:o-i,az:a,bx:r+t,bz:a,nx:0,nz:-1},{k:"w",f:s.f.w,ax:r,az:a+t,bx:r,bz:c-e,nx:-1,nz:0},{k:"s",f:s.f.s,ax:r+e,az:c,bx:o-n,bz:c,nx:0,nz:1},{k:"e",f:s.f.e,ax:o,az:c-n,bx:o,bz:a+i,nx:1,nz:0}];for(let u of h)u.len=Math.hypot(u.bx-u.ax,u.bz-u.az),u.M=X_(u.f,u.len,s);return h}function G0(s,t,e,n,i,r,a,o,c,h,u,f,l,d,m,p,x=[0,0]){let g=u.f,_=h.y0,v=h.y1;if(u.g&&(s.mat(g.g,0,0,1),s.wallN(t,e,n,i,_,u.gTop,r,a,o,c,l,0,d,1),_=u.gTop,_>=v-.01))return;s.mat(g.L,0,0,f);let[y,b]=x;u.bays?s.wallN(t,e,n,i,_,v,r,a,o,c,y+m,b,y+p,b+(v-_)*u.vs):s.wallN(t,e,n,i,_,v,r,a,o,c,y+m,b+_/u.t,y+p,b+v/u.t)}function $d(s,t,e,n=[[0,0],[0,0],[0,0],[0,0]]){let i=t.seg||2,r=W0(t);r.forEach((o,c)=>{o.M&&G0(s,o.ax,o.az,o.bx,o.bz,o.nx,o.nz,o.nx,o.nz,t,o.M,e,0,o.M.g?o.M.ug1:0,0,o.M.uu1,n[c])});let a=[[t.x0,t.z0,1,1,-Math.PI/2],[t.x0,t.z1,1,-1,-Math.PI],[t.x1,t.z1,-1,-1,-1.5*Math.PI],[t.x1,t.z0,-1,1,-2*Math.PI]];for(let o=0;o<4;o++){let c=t.rc[o];if(!(c>.01))continue;let h=r[o],u=r[(o+1)%4],f=h.M||u.M,l=u.M||h.M;if(!f)continue;let[d,m,p,x,g]=a[o],_=d+p*c,v=m+x*c,y=c*Math.PI/2/i,b=Math.ceil(i/2);for(let S=0;S<i;S++){let M=g-S/i*Math.PI/2,w=g-(S+1)/i*Math.PI/2,A=Math.cos(M),E=Math.sin(M),R=Math.cos(w),L=Math.sin(w),N=_+A*c,P=v+E*c,U=_+R*c,G=v+L*c;if(S<b){let O=f,W=O.g?O.ug1:0,V=O.uu1,$=S*y,J=(S+1)*y,pt=O===h.M,Ft=pt?W:0,j=pt?V:0;G0(s,N,P,U,G,A,E,R,L,t,O,e,Ft+$*O.ugpm,Ft+J*O.ugpm,j+$*O.uupm,j+J*O.uupm,n[pt?o:(o+1)%4])}else{let O=l,W=(i-S)*y,V=(i-S-1)*y;G0(s,N,P,U,G,A,E,R,L,t,O,e,-W*O.ugpm,-V*O.ugpm,-W*O.uupm,-V*O.uupm,n[O===u.M?(o+1)%4:o])}}}s.mat(t.roof).hex("#ffffff").outlineCap(Ji(t.x0,t.z0,t.x1,t.z1,t.rc,i),t.y1,6)}function jd(s,t,e,n=1/0){let i=t.M;if(!i||!i.bays||!i.meta.wins)return;let r=i.g?i.gTop:s.y0,a=1/i.vs,o=Math.ceil((Math.min(s.y1,n)-r)/a),c=Math.ceil(i.uu1),h=(t.bx-t.ax)/t.len,u=(t.bz-t.az)/t.len,f=i.meta.floors;for(let l=0;l<o;l++)for(let d of i.meta.wins){let m=r+(l+d.v0)*a,p=r+(l+d.v1)*a;if(p>s.y1-.05||p>n)continue;let x=l*f+Math.floor(d.v0*f);for(let g=0;g<c;g++){let _=g+d.u0,v=g+d.u1;if(v>i.uu1+1e-4)continue;let y=_/i.uupm,b=v/i.uupm;e(d,t.ax+h*y,t.az+u*y,t.ax+h*b,t.az+u*b,m,p,x,g)}}}var V0=Math.PI,Y_={house:1,machiya:1,warehouse:1,garden:1,shrine:1,parking:1,izakaya:1,tower:1},q_=Ct("#ff2a1a"),K_=Ct("#fff0d0");function Z_(s){let t=null;for(let e of s.shells)!e.pitched&&(!t||e.y1>t.y1)&&(t=e);return t}function tp(s){if(Y_[s.type]||!s.shells.length)return;let t=Z_(s);if(!t||t.y1<7.5)return;let e=new Lt(s.seed^12055),n=t.rc?Math.max(t.rc[0],t.rc[1],t.rc[2],t.rc[3]):0,i=.8+Math.min(n,4)*.6,r=t.x1-t.x0,a=t.z1-t.z0,o=[],c=(h,u,f,l)=>h>=t.x0+.5&&u>=t.z0+.5&&f<=t.x1-.5&&l<=t.z1-.5&&!o.some(d=>h<d.x1+.7&&f>d.x0-.7&&u<d.z1+.7&&l>d.z0-.7);if(s.type!=="tower"&&r>6.5&&a>6.5&&e.chance(.85)){let h=e.range(2.4,Math.min(4,r*.35)),u=e.range(2.4,Math.min(3.6,a*.35)),f=e.range(2.5,3);for(let l=0;l<8;l++){let d=e.chance(.5)?t.x0+i:t.x1-i-h,m=e.chance(.5)?t.z0+i:t.z1-i-u;if(c(d,m,d+h,m+u)){o.push({kind:"hut",x0:d,z0:m,x1:d+h,z1:m+u,h:f,door:e.int(0,3),tint:e.pick(["#d0ccc4","#c8c8c4","#d8d0c4","#bfc4c8"])});break}}}if(r>5&&a>5&&e.chance(s.type==="tower"||s.type==="office"?.3:.65)){let h=e.chance(.5),u=e.range(.7,1.05),f=e.range(1.8,2.8),l=e.range(1.4,2),d=h?u*2:f,m=h?u*2:l;for(let p=0;p<10;p++){let x=e.range(t.x0+i,t.x1-i-d),g=e.range(t.z0+i,t.z1-i-m);if(c(x,g,x+d,g+m)){o.push({kind:h?"tank":"ftank",x0:x,z0:g,x1:x+d,z1:g+m,h:h?e.range(1.3,1.9):e.range(1.2,1.6),leg:e.range(.9,1.5),tint:e.pick(["#d8dcd8","#c8d0d8","#e0d8c8","#b8c8d0","#e8e8e4"])});break}}}if(o.length){s.roofKit={s:t,items:o};for(let h of o)s.cols.push({t:0,x0:h.x0,y0:t.y1,z0:h.z0,x1:h.x1,y1:t.y1+(h.kind==="hut"?h.h:h.leg+h.h),z1:h.z1,m:0})}}function ep(s,t){let e=s.roofKit;if(!e)return;let n=e.s.y1;for(let i of e.items)if(i.kind==="hut")t.reset().mat(T.F_BLANK).hex(i.tint).box(i.x0,n,i.z0,i.x1,n+i.h,i.z1,{tile:4,topLayer:T.ROOF_CONCRETE}),t.mat(T.CONCRETE).hex("#bdb8b0").box(i.x0-.08,n+i.h,i.z0-.08,i.x1+.08,n+i.h+.12,i.z1+.08,{tile:4});else if(i.kind==="tank"){let r=(i.x0+i.x1)/2,a=(i.z0+i.z1)/2,o=(i.x1-i.x0)/2;t.reset().mat(T.METAL).hex("#5a6066").box(r-o*.75,n,a-o*.75,r+o*.75,n+i.leg,a+o*.75,{top:!1}),t.mat(T.PAINT).hex(i.tint).cyl(r,n+i.leg,a,o,o,i.h,10,1),t.cyl(r,n+i.leg+i.h,a,o,o*.25,.3,10,1)}else t.reset().mat(T.METAL).hex("#5a6066").box(i.x0+.1,n,i.z0+.1,i.x1-.1,n+i.leg,i.z1-.1,{top:!1}),t.mat(T.PANEL_GRID).hex(i.tint).box(i.x0,n+i.leg,i.z0,i.x1,n+i.leg+i.h,i.z1);t.reset()}function np(s,t,e=1,n="#c8c4bc"){let i=s.mb,r=t.rc||[0,0,0,0],a=t.seg||2,o=.22,c=t.y1,h=Ji(t.x0,t.z0,t.x1,t.z1,r,a),u=fi(t.x0,t.z0,t.x1,t.z1,r,a,-o);i.reset().mat(T.CONCRETE).hex(n),i.outlineWalls(h,c,c+e-.1,4),i.outlineWalls(u,c,c+e-.1,4,!0),i.hex($_(n,1.08)).rrBand(t.x0,t.z0,t.x1,t.z1,r,a,c+e-.1,c+e,.06,4,o+.05),s.box(t.x0,c,t.z0,t.x1,c+e,t.z0+o),s.box(t.x0,c,t.z1-o,t.x1,c+e,t.z1),s.box(t.x0,c,t.z0,t.x0+o,c+e,t.z1),s.box(t.x1-o,c,t.z0,t.x1,c+e,t.z1),i.reset()}function J_(s,t,e=.25,n=1.1){let i=s.mb,r=(t.rc||[0,0,0,0]).map(h=>Math.max(0,h-e)),a=Ji(t.x0+e,t.z0+e,t.x1-e,t.z1-e,r,2);i.reset().mat(T.METAL).hex("#8a9096");let o=t.y1,c=a.length;for(let h=0;h<c;h++){let u=a[h],f=a[(h+1)%c];i.pipe(u.x,o+n,u.z,f.x,o+n,f.z,.03,5),i.pipe(u.x,o+n*.5,u.z,f.x,o+n*.5,f.z,.02,4);let l=Math.hypot(f.x-u.x,f.z-u.z),d=Math.max(1,Math.round(l/1.8));for(let m=0;m<d;m++){let p=m/d,x=u.x+(f.x-u.x)*p,g=u.z+(f.z-u.z)*p;i.pipe(x,o,g,x,o+n,g,.025,4)}}s.box(t.x0,o,t.z0,t.x1,o+n,t.z0+e+.05),s.box(t.x0,o,t.z1-e-.05,t.x1,o+n,t.z1),s.box(t.x0,o,t.z0,t.x0+e+.05,o+n,t.z1),s.box(t.x1-e-.05,o,t.z0,t.x1,o+n,t.z1),i.reset()}function $_(s,t){let e=parseInt(s.slice(1),16),n=i=>Math.max(0,Math.min(255,Math.round(i*t))).toString(16).padStart(2,"0");return"#"+n(e>>16&255)+n(e>>8&255)+n(e&255)}function X0(s,t,e,n,i,r=1,a="#e6e6e0"){s.at(t,e,n,i).mat(T.PAINT).hex(a).rbox(-.42*r,0,0,.42*r,.62*r,.3*r,.035,2,.03),s.mat(T.GRATING).hex("#8e908c").cyl(.12*r,.31*r,.302*r,.21*r,.21*r,.001,10,0),s.at(t,e,n,i).mat(T.LOUVER).hex("#d0d0ca").box(-.38*r,.08*r,.301*r,-.16*r,.54*r,.305*r,{sides:4,top:!1}),s.mat(T.METAL).hex("#3c3e40").box(-.4*r,-.04,.04,-.32*r,0,.26*r).box(.32*r,-.04,.04,.4*r,0,.26*r),s.reset()}function ip(s,t,e,n,i=1){let r=s.mb,a=e.x1-e.x0,o=e.z1-e.z0,c=e.y1;if(a<3.5||o<3.5)return;let h=t&&t.roofKit&&t.roofKit.s===e?t.roofKit:null,u=h?h.items.map(x=>({x0:x.x0,z0:x.z0,x1:x.x1,z1:x.z1})):[],f=e.rc?Math.max(e.rc[0],e.rc[1],e.rc[2],e.rc[3]):0,l=.6+Math.min(f,4)*.5,d=(x,g)=>{for(let _=0;_<8;_++){if(e.x1-e.x0-2*l<x||e.z1-e.z0-2*l<g)return null;let v=n.range(e.x0+l,e.x1-l-x),y=n.range(e.z0+l,e.z1-l-g);if(u.some(S=>v<S.x1+.4&&v+x>S.x0-.4&&y<S.z1+.4&&y+g>S.z0-.4))continue;let b={x0:v,z0:y,x1:v+x,z1:y+g};return u.push(b),b}return null};if(h)for(let x of h.items)x.kind==="hut"?Q_(s,x,c,n):tv(s,x,c,n);let m=t&&(t.type==="apartment"||t.type==="apaato"||t.type==="pencil"&&(t.dt==="residential"||t.dt==="mixed"||t.dt==="oldtown")),p=Math.min(10,Math.floor(a*o/26*i)+1);for(let x=0;x<p;x++){let g=n.next();if(g<.3){let _=n.int(2,5),v=d(_*.95+.2,1.1);if(!v)continue;r.reset().mat(T.METAL).hex("#5a5e62"),r.box(v.x0,c,v.z0+.15,v.x1,c+.12,v.z0+.25).box(v.x0,c,v.z1-.25,v.x1,c+.12,v.z1-.15);for(let M=0;M<_;M++)X0(r,v.x0+.55+M*.95,c+.12,v.z0+.3,0,1.05);let b=v.z0-e.z0<e.z1-v.z1?e.z0+.4:e.z1-.4;r.mat(T.PAINT).hex("#d8d2c0");let S=v.x0+.3;r.rbox(S-.09,c,Math.min(b,v.z0),S+.09,c+.16,Math.max(b,v.z1),.03,1,.02),s.box(v.x0,c,v.z0,v.x1,c+.8,v.z1)}else if(g<.42){let _=d(1.1,1.1);if(!_)continue;let v=(_.x0+_.x1)/2,y=(_.z0+_.z1)/2;r.reset().mat(T.METAL).hex("#9aa0a4").cyl(v,c,y,.42,.42,.7,10,0),r.hex("#b8bcc0").cyl(v,c+.7,y,.5,.12,.35,10,1),r.hex("#6a6e72").cyl(v,c+.62,y,.44,.44,.08,10,0),s.box(_.x0,c,_.z0,_.x1,c+1,_.z1)}else if(g<.52){let _=n.range(2.5,Math.min(7,a-2*l-.8)),v=n.chance(.5),y=v?d(_,.7):d(.7,_);if(!y)continue;r.reset().mat(T.METAL).hex("#a8acb0");let b=n.range(.5,1);r.rbox(y.x0,c+b-.25,y.z0,y.x1,c+b+.25,y.z1,.06,2,.04);let S=v?y.x0:y.z0,M=v?y.x1:y.z1;r.hex("#6a6e72");for(let E=S+.5;E<M-.3;E+=1.5)v?r.box(E-.04,c,y.z0+.1,E+.04,c+b-.25,y.z1-.1):r.box(y.x0+.1,c,E-.04,y.x1-.1,c+b-.25,E+.04);let w=v?y.x1-.35:(y.x0+y.x1)/2,A=v?(y.z0+y.z1)/2:y.z1-.35;r.hex("#a8acb0").cyl(w,c+b,A,.22,.22,.9,8,0),r.hex("#c0c4c8").cyl(w,c+b+.9,A,.38,.05,.25,8,1),s.box(y.x0,c,y.z0,y.x1,c+b+.25,y.z1)}else if(g<.6){let _=d(1,.6);if(!_)continue;r.reset().mat(T.PAINT).hex(n.pick(["#d8d4c4","#c8ccc8","#b8bcb8"])).rbox(_.x0,c,_.z0,_.x1,c+1.4,_.z1,.05,2,.04),r.mat(T.METAL).hex("#5a5e62").box(_.x0+.05,c+1.4,_.z0-.05,_.x1-.05,c+1.46,_.z1+.05),s.box(_.x0,c,_.z0,_.x1,c+1.4,_.z1)}else if(g<.68){let _=d(.4,.4);if(!_)continue;let v=_.x0+.2,y=_.z0+.2,b=n.range(2.5,5);r.reset().mat(T.METAL).hex("#9aa0a6").pipe(v,c,y,v,c+b,y,.03,5);let S=n.next()*V0,M=Math.cos(S),w=Math.sin(S);for(let A=0;A<2;A++){let E=c+b-.3-A*.7;r.pipe(v-M*.8,E,y-w*.8,v+M*.8,E,y+w*.8,.012,3);for(let R=-3;R<=3;R++){let L=v+M*R*.25,N=y+w*R*.25,P=.35-Math.abs(R)*.03;r.pipe(L+w*P,E,N-M*P,L-w*P,E,N+M*P,.008,3)}}for(let A of[.3,2.4,4.5])j_(r,v,c+b*.7,y,v+Math.cos(A)*1.4,c,y+Math.sin(A)*1.4)}else if(g<.74){let _=d(.8,.8);if(!_)continue;let v=(_.x0+_.x1)/2,y=(_.z0+_.z1)/2;r.reset().mat(T.PAINT).hex("#e8e8e8").pipe(v,c,y,v,c+.9,y,.04,5),r.at(v,c+.9,y,n.next()*6).cyl(0,-.02,.06,.04,.45,.2,10,1),r.reset()}else if(g<.8&&(m||n.chance(.3))){let _=n.int(2,4),v=n.int(1,2),y=d(_*1.05,v*1.8);if(!y)continue;for(let b=0;b<v;b++){let S=y.z0+b*1.8,M=S+1.6;r.reset().mat(T.METAL).hex("#8a9096"),r.box(y.x0,c,M-.06,y.x0+.06,c+.95,M).box(y.x1-.06,c,M-.06,y.x1,c+.95,M),r.box(y.x0,c,S,y.x0+.06,c+.25,S+.06).box(y.x1-.06,c,S,y.x1,c+.25,S+.06),r.mat(T.SOLAR,0,Qt).white().quad(y.x0,c+.3,S,y.x1,c+.3,S,y.x1,c+1,M,y.x0,c+1,M,0,0,_,1.6),r.mat(T.METAL).hex("#4a4e52").quad(y.x1,c+.3,S,y.x0,c+.3,S,y.x0,c+1,M,y.x1,c+1,M,0,0,1,1)}s.box(y.x0,c,y.z0,y.x1,c+1,y.z1)}else if(g<.86&&m){let _=n.range(2.5,4),v=d(_,.6);if(!v)continue;let y=(v.z0+v.z1)/2;r.reset().mat(T.METAL).hex("#b0b4b8");for(let b of[v.x0,v.x1])r.pipe(b,c,y,b,c+1.8,y,.03,4),r.pipe(b,c+1.7,y-.3,b,c+1.7,y+.3,.02,4);for(let b of[-.25,.25])r.pipe(v.x0,c+1.7,y+b,v.x1,c+1.7,y+b,.012,3);Qd(r,v.x0+.2,v.x1-.2,c+1.69,y-.25,n),Qd(r,v.x0+.3,v.x1-.3,c+1.69,y+.25,n)}else if(g<.9){let _=d(n.range(1.2,2.4),n.range(1,1.8));if(!_)continue;r.reset().mat(T.CONCRETE).hex("#b8b4ac").box(_.x0,c,_.z0,_.x1,c+.3,_.z1,{top:!1}),r.mat(T.F_GLASS_DARK,0,Qt).hex("#8aa0b0");let v=(_.x0+_.x1)/2;r.quad(_.x0,c+.3,_.z1,_.x1,c+.3,_.z1,_.x1,c+.6,(_.z0+_.z1)/2,_.x0,c+.6,(_.z0+_.z1)/2,0,0,.3,.3),r.quad(_.x1,c+.3,_.z0,_.x0,c+.3,_.z0,_.x0,c+.6,(_.z0+_.z1)/2,_.x1,c+.6,(_.z0+_.z1)/2,0,0,.3,.3),s.box(_.x0,c,_.z0,_.x1,c+.6,_.z1)}else if(g<.95&&t&&(t.type==="commercial"||t.type==="office"||t.type==="dept"||t.type==="hotel")){let _=d(n.range(2,4),n.range(.9,1.4));if(!_)continue;r.reset().mat(T.WOOD).hex("#8a6a48").rbox(_.x0,c,_.z0,_.x1,c+.5,_.z1,.06,2,.04),r.mat(T.DIRT).hex("#5a4a38").flat(_.x0+.08,_.z0+.08,_.x1-.08,_.z1-.08,c+.45,2),r.mat(T.FOLIAGE,0,qe);for(let v=_.x0+.4;v<_.x1-.2;v+=n.range(.5,.8))r.hex(n.pick(["#4a7a3a","#5a8a42","#3a6a32"])).blob(v,c+.75,(_.z0+_.z1)/2,.4,.35,.35,6,4,.25,v*31|0);s.box(_.x0,c,_.z0,_.x1,c+.5,_.z1)}else{let _=d(.3,.3);if(!_)continue;r.reset().mat(T.METAL).hex("#4a4e52").cyl(_.x0+.15,c,_.z0+.15,.08,.08,.5,6,1),r.hex("#6a6e72").cyl(_.x0+.15,c+.5,_.z0+.15,.12,.12,.08,6,1)}}if(c>45){let x=e.rc||[0,0,0,0],g=[[e.x0,e.z0,1,1],[e.x0,e.z1,1,-1],[e.x1,e.z1,-1,-1],[e.x1,e.z0,-1,1]];for(let _=0;_<4;_++){let v=.4+x[_]*.32,y=g[_][0]+g[_][2]*v,b=g[_][1]+g[_][3]*v;r.reset().mat(T.METAL).hex("#5a5e62").cyl(y,c+1,b,.06,.06,.5,6,0),r.mat(T.WHITE,4,ve).hex("#ff3020").cyl(y,c+1.5,b,.14,.14,.18,8,1),s.gb.halo(y,c+1.6,b,1.6,q_,.9,0,!0)}}if(c>20&&n.chance(.6)){let x=e.x0+1.2+n.next()*Math.max(.1,a-2.4),g=e.z0+1.2+n.next()*Math.max(.1,o-2.4);r.reset().mat(T.METAL).hex("#c0c4c8").pipe(x,c,g,x,c+3.5,g,.025,4),r.blob(x,c+3.55,g,.06,.06,.06,6,3,0,1)}t&&t.shells.includes(e)&&!e.hasParapet&&e.y1>6&&!e.pitched&&J_(s,e),r.reset()}function j_(s,t,e,n,i,r,a){s.mat(T.METAL).hex("#4a4a4a").pipe(t,e,n,i,r,a,.006,3)}function Qd(s,t,e,n,i,r){s.mat(T.WHITE,0,qe);for(let a=t;a<e-.2;a+=r.range(.35,.6)){if(r.chance(.25))continue;let o=r.range(.25,.5),c=r.range(.35,.8);s.hex(r.pick(["#f4f4f0","#e8e0d0","#9ab8d8","#d88a8a","#f0e090","#a8c8a0","#606870","#f0c0d0"])),s.quad(a,n-c,i,a+o,n-c,i,a+o,n,i,a,n,i,0,0,1,1),s.quad(a+o,n-c,i,a,n-c,i,a,n,i,a+o,n,i,0,0,1,1)}}function Q_(s,t,e,n){let i=s.mb,r=(t.x0+t.x1)/2,a=(t.z0+t.z1)/2,o=t.door,c=.9,h=2,u,f,l,d,m,p,x=0,g=0;o===0?(u=r-c/2,l=r+c/2,f=t.z0-.04,d=t.z0,g=-1):o===1?(u=r-c/2,l=r+c/2,f=t.z1,d=t.z1+.04,g=1):o===2?(f=a-c/2,d=a+c/2,u=t.x0-.04,l=t.x0,x=-1):(f=a-c/2,d=a+c/2,u=t.x1,l=t.x1+.04,x=1),i.reset().mat(T.DOOR_STEEL).hex(n.pick(["#9aa0a6","#7a8a96","#8a7a6a","#a8a090"])).box(u,e,f,l,e+h,d),i.mat(T.METAL).hex("#4a4e52").box(Math.min(u,l)-.06,e+h,Math.min(f,d)-(g?0:.06),Math.max(u,l)+.06,e+h+.08,Math.max(f,d)+(g?0:.06)),m=(u+l)/2+x*.12,p=(f+d)/2+g*.12,i.mat(T.WHITE,2.4,0,.1).hex("#fff4dc").box(m-.12,e+h+.25,p-.12,m+.12,e+h+.4,p+.12),s.light(m+x*.4,e+h+.2,p+g*.4,K_,.9,5,.1,{pool:1.6,groundY:e+.01,halo:.25,haloI:.5});let _=o===3?t.x0-.25:o===2?t.x1+.25:r+(t.x1-t.x0)*.25,v=o===1?t.z0-.25:o===0?t.z1+.25:a+(t.z1-t.z0)*.25;sp(i,_,e,v,e+t.h+1,o<=1?0:V0/2),i.reset().mat(T.METAL).hex("#8a9096").cyl(t.x0+.4,e+t.h+.12,t.z0+.4,.07,.07,.8,6,1),n.chance(.5)&&i.pipe(t.x1-.3,e+t.h+.12,t.z1-.3,t.x1-.3,e+t.h+2.2,t.z1-.3,.02,4),i.reset()}function tv(s,t,e,n){let i=s.mb;i.reset().mat(T.METAL).hex("#5a6066");let r=.12,a=[[t.x0+r,t.z0+r],[t.x1-r,t.z0+r],[t.x1-r,t.z1-r],[t.x0+r,t.z1-r]];for(let h=0;h<4;h++){let u=a[h],f=a[(h+1)%4];i.box(u[0]-.05,e,u[1]-.05,u[0]+.05,e+t.leg,u[1]+.05),i.beam(u[0],e+.15,u[1],f[0],e+t.leg-.1,f[1],.04,.04),i.beam(u[0],e+t.leg-.05,u[1],f[0],e+t.leg-.05,f[1],.07,.07)}sp(i,t.x1+.22,e,(t.z0+t.z1)/2,e+t.leg+t.h+.3,V0/2),i.reset().mat(T.METAL).hex("#8a9aa6");let o=t.x0+.3,c=t.z1+.15;i.pipeLine([[o,e+t.leg+.2,c-.15],[o,e+t.leg+.2,c],[o,e+.15,c],[o-1.2,e+.15,c]],.05,6),i.reset()}function sp(s,t,e,n,i,r,a=.45){let o=Math.cos(r),c=Math.sin(r),h=t-o*a/2,u=n+c*a/2,f=t+o*a/2,l=n-c*a/2;s.reset().mat(T.METAL).hex("#7a8086"),s.pipe(h,e,u,h,i,u,.025,4).pipe(f,e,l,f,i,l,.025,4);for(let d=e+.3;d<i-.1;d+=.3)s.pipe(h,d,u,f,d,l,.015,3)}var En=Math.PI,ev=["F_TILE_WHITE","F_TILE_BEIGE","F_TILE_GREY","F_TILE_BROWN","F_TILE_PINK","F_PANEL_GREEN"],Y0=["F_COMMERCIAL","F_COMMERCIAL","F_KARAOKE","F_TILE_WHITE","F_TILE_GREY","F_GLASS_DARK","F_TILE_BEIGE"],nv=["F_OFFICE_PUNCH","F_OFFICE_RIBBON","F_OFFICE_GRID","F_TILE_BEIGE","F_PANEL_GREEN","F_GLASS_SILVER"],iv=["F_GLASS_BLUE","F_GLASS_TEAL","F_GLASS_DARK","F_GLASS_SILVER","F_OFFICE_GRID","F_OFFICE_RIBBON"],up=["#ff3b6b","#ff8a1f","#ffd21f","#3bff9a","#29d8ff","#4f7bff","#c44fff","#ff4fd8","#ffffff"];function ji(s,t){return T[s.pick(t)]}function rp(s,t,e=t,n=t,i=t){return{x0:s.x0+t,z0:s.z0+e,x1:s.x1-n,z1:s.z1-i}}function ti(s,t,e,n,i){let r={x0:s.x0,z0:s.z0,x1:s.x1,z1:s.z1};return t==="s"?(r.z1-=e,r.z0+=i,r.x0+=n,r.x1-=n):t==="n"?(r.z0+=e,r.z1-=i,r.x0+=n,r.x1-=n):t==="e"?(r.x1-=e,r.x0+=i,r.z0+=n,r.z1-=n):(r.x0+=e,r.x1-=i,r.z0+=n,r.z1-=n),r}var ap=.14,dp={n:"s",s:"n",e:"w",w:"e"};function pp(s,t,e){let n=s.dtype,i=s.x1-s.x0,r=s.z1-s.z0,a=s.front==="n"||s.front==="s"?i:r,o=s.front==="n"||s.front==="s"?r:i,c=i*r,h=t.stations.some(m=>Math.hypot(m.x-(s.x0+s.x1)/2,m.z-(s.z0+s.z1)/2)<220),u=s.block.edges[s.front].kind,f,l=e.next();s.interior&&c<140?f=e.chance(.5)?"parking":"garden":n==="towers"?f=c>1100?l<.75?"tower":"office":c>300?"office":"pencil":n==="office"?f=c>1200&&l<.35?"tower":c>280?"office":l<.7?"pencil":"apartment":n==="neon"||n==="entertainment"?s.corner&&l<.12&&c>120?f="konbini":c>900&&l<.5?f="dept":n==="entertainment"&&l<.18?f="hotel":a<7&&o<14?f="izakaya":l<.06?f="parking":f=a>13?"commercial":"pencil":n==="upscale"?c>700&&l<.45?f="dept":l<.15?f="office":f="commercial":n==="mixed"?s.corner&&l<.15&&c>120?f="konbini":l<.3?f="pencil":l<.55?f="apartment":l<.66?f=c>250?"office":"pencil":l<.74?f="apaato":l<.82?f="izakaya":l<.88?f="parking":f="house":n==="residential"?s.corner&&l<.08&&c>140&&u!=="alley"?f="konbini":l<.48?f="house":l<.66?f="apaato":l<.84?f="apartment":l<.9?f="parking":l<.93?f="shrine":l<.97?f="izakaya":f="garden":n==="oldtown"?l<.5?f="machiya":l<.68?f="izakaya":l<.84?f="house":l<.9?f="apaato":l<.94?f="shrine":f="apartment":n==="harbor"?f=l<.65?"warehouse":l<.85?"office":"parking":f="house",(f==="apartment"||f==="apaato")&&(a<9||o<9)&&(f=a<8?"izakaya":"pencil"),f==="house"&&(a<6||o<7)&&(f="izakaya"),f==="konbini"&&(a<10||o<9)&&(f="pencil"),f==="tower"&&(a<26||o<26)&&(f="office"),(f==="pencil"||f==="izakaya"||f==="machiya")&&(a<4||o<5)&&(f="garden");let d={type:f,lot:s,front:s.front,d:s.d,dt:n,seed:Math.floor(e.next()*1e9),shells:[],cols:[],occ:e.range(.35,1),screens:[],farSigns:[],nearStation:h};gp[f](d,s,e,t),mp[f]&&sv(d,s,new Lt(d.seed^41246)),Jd(d,new Lt(d.seed^20907)),tp(d);for(let m of d.shells)m.noCol||d.cols.push({t:0,x0:m.x0,y0:m.y0,z0:m.z0,x1:m.x1,y1:m.y1+(m.roofH||0)*.6,z1:m.z1,m:0});return d.h=d.shells.reduce((m,p)=>Math.max(m,p.y1+(p.roofH||0)),0),d.fp=d.fp||{x0:s.x0,z0:s.z0,x1:s.x1,z1:s.z1},d}var mp={house:.85,apaato:.55,apartment:.45,pencil:.5,izakaya:.55,machiya:.6,commercial:.35,hotel:.3};function sv(s,t,e){if(s.dt==="upscale"||s.dt==="towers"||s.dt==="office"&&s.type!=="pencil"||!e.chance(mp[s.type]))return;let n=Gt.forRect(t,t.front),i=(L,N)=>{let P=L-n.ox,U=N-n.oz;return[P*n.c-U*n.s,P*n.s+U*n.c]},r=0,a=1/0,o=-1/0,c=[s.fp,...s.shells];for(let L of c)for(let[N,P]of[[L.x0,L.z0],[L.x1,L.z0],[L.x0,L.z1],[L.x1,L.z1]]){let[U,G]=i(N,P);r=Math.min(r,G),a=Math.min(a,U),o=Math.max(o,U)}let h=n.W,u=n.D,f=u+r,l=e.range(.9,1.5),d=s.type==="house"?.55:.35;s.type==="house"&&rv(s,t,e,n,i,d);let m=Math.min(12,f-l-d);if(m<2.6)return;let p=s.dt==="residential"||s.dt==="oldtown",x=s.type==="house"?Math.max(2.4,h*.3):d,g=h-x-d;if(g<3)return;let _=Math.min(g,Math.max(3,g*e.range(.55,1)),11),v=s.type==="house"?h-d-_:e.chance(.5)?x:h-d-_,y=-u+d,b=y+m,S=n.rect(v,y,v+_,b),M=e.next(),w;m>=5&&_>=6&&M<(p?.2:.4)?w="mini":M<(p?.7:.55)?w="back":w="shed";let A=L=>({L,g:-1,gh:0,bay:3,fh:2.8}),E=L=>t.touch&&t.touch[L]||t.pside===L,R=(L,N)=>{let P=ks(t.front,L,N,N,N);for(let U of["n","e","s","w"])E(U)&&P[U]===N&&(P[U]=L);return P};if(w==="back"){let L=T[e.pick(["F_HOUSE_WHITE","F_HOUSE_BEIGE","F_HOUSE_DARK","F_HOUSE_BEIGE"])],N=m>4&&e.chance(.65)?2:1,P=T[e.pick(["ROOF_TILE_GREY","ROOF_TILE_BROWN","ROOF_METAL","ROOF_TILE_BLUE"])];ze(s,S,0,2.8*N,R(A(L),A(L)),P,{pitched:e.chance(.7)?"gable":"hip",roofH:e.range(1.2,2),tint:e.pick(["#ffffff","#f4ece0","#e8e4dc","#eef0f2"]),annex:!0})}else if(w==="mini"){let L=p?e.int(2,3):e.int(2,4),N=T[e.pick(["F_APT_PLAIN","F_TILE_GREY","F_TILE_BROWN","F_APT_PLAIN"])];ze(s,S,0,3*L,R({L:N,g:-1,gh:0,bay:3,fh:3},{L:T.F_BLANK,g:-1,gh:0,bay:3,fh:3}),T.ROOF_CONCRETE,{tint:e.pick(["#ffffff","#ece6dc","#e2e2e6"]),annex:!0})}else{let L=e.range(2.3,2.9),N=e.chance(.5)?T.CORRUGATED:T.F_BLANK;ze(s,S,0,L,{n:A(N),e:A(N),s:A(N),w:A(N)},T.ROOF_METAL,{tint:e.pick(["#c8d0d4","#d8d0c0","#b8c4b8","#d0c8c0","#e0e0dc"]),annex:!0,shed:!0})}}function rv(s,t,e,n,i,r){let a=s.shells[0],o=1/0,c=-1/0,h=-1/0,u=1/0;for(let[M,w]of[[a.x0,a.z0],[a.x1,a.z0],[a.x0,a.z1],[a.x1,a.z1]]){let[A,E]=i(M,w);o=Math.min(o,A),c=Math.max(c,A),h=Math.max(h,E),u=Math.min(u,E)}let f=o-r,l=n.W-r-c,d=l>=f,m=(d?l:f)-.8;if(m<2.4||!e.chance(.75))return;let p=Math.min(m,e.range(2.4,5)),x=d?c+.8:o-.8-p,g=Math.max(u+e.range(0,1.5),d?-n.D+r:-n.D+2.8),_=h-e.range(.6,2);if(_-g<2.4)return;let v=n.rect(x,g,x+p,_),y=_-g>4&&e.chance(.35),S={L:y?a.f.n.L:e.chance(.5)?T.CORRUGATED:T.F_BLANK,g:-1,gh:0,bay:3,fh:2.8};ze(s,v,0,y?5.4:e.range(2.3,2.8),{n:S,e:S,s:S,w:S},T.ROOF_METAL,{tint:y?a.tint:e.pick(["#c8d0d4","#d8d0c0","#b8c4b8","#e0e0dc"]),annex:!0,shed:!y})}function Ti(s,t,e,n={}){let i=s.lot,r={};for(let a of["n","e","s","w"]){let o=i.touch&&i.touch[a]||i.pside===a,c=a===t,h=c?e:o?n.side??e:n.blank??(n.allSides?e:T.F_BLANK);a===dp[t]&&!o&&(h=n.back??(n.allSides?e:T.F_BLANK)),r[a]={L:h,g:(c||o&&n.groundSides)&&n.g!==void 0?n.g:n.gAll!==void 0?n.gAll:-1,gh:n.gh||4,bay:n.bay||3.4,fh:n.fh||3.3}}return r}function ze(s,t,e,n,i,r=T.ROOF_CONCRETE,a={}){let o={x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1,y0:e,y1:n,f:i,roof:r,...a};return s.shells.push(o),o}function op(s,t,e,n,i,r,a,o){let c=new Lt(s.seed^61925),h=Gt.forRect(e,t.front),u=t.touch||{},f={s:["w","e"],n:["e","w"],e:["s","n"],w:["n","s"]}[t.front],l=u[f[1]]?"r":u[f[0]]?"l":null,d=2.5,m=4.8;if(!l||!t.corner||h.W<7||h.D<11||a<3||!c.chance(.4)){ze(s,e,0,n,o);return}ze(s,h.rect(0,-(h.D-m),h.W,0),0,n,o);let p=l==="r"?0:d,x=l==="r"?h.W-d:h.W;ze(s,h.rect(p,-h.D,x,-(h.D-m)),0,n,o),s.fireStair={side:l,sw:d,sd:m,gh:i,fh:r,floors:a,xa:l==="r"?h.W-d:0,xb:l==="r"?h.W:d,col:c.pick(["#4a5048","#5a4a3a","#6a6e72","#3a4a5a","#7a3a2a"])}}var gp={pencil(s,t,e){let n=s.dt==="entertainment"||s.dt==="neon",i=s.dt==="mixed"?e.int(3,7):s.dt==="office"||s.dt==="towers"?e.int(5,11):e.int(4,n?10:8)+(s.nearStation?e.int(0,3):0),r=3.3,a=4,o=ti(t,t.front,e.range(0,.6),.25,.3);s.fp=o,s.floors=i,s.fh=r;let c=n?ji(e,Y0):ji(e,ev.concat(Y0)),h=n?T[e.pick(["G_SHOP","G_RESTAURANT","G_RESTAURANT","G_SHOP","G_SHUTTER"])]:T[e.pick(["G_SHOP","G_RESTAURANT","G_SHUTTER","G_APT_ENTRANCE"])],u=a+(i-1)*r;op(s,t,o,u,a,r,i,Ti(s,t.front,c,{g:h,gh:a,fh:r,bay:3.2,groundSides:!0})),s.signage=n?1:s.d.P.signs,Pc(s,e,u)},hotel(s,t,e){gp.pencil(s,t,e),s.hotel=!0,s.shells[0].f[t.front].L=T.F_KARAOKE},commercial(s,t,e){let n=s.dt==="upscale",i=n?e.int(6,11):e.int(5,9)+(s.nearStation?e.int(0,3):0),r=n?3.8:3.4,a=n?5:4.2,o=ti(t,t.front,n?0:e.range(0,.5),.3,.3);s.fp=o,s.floors=i,s.fh=r;let c=n?ji(e,["F_GLASS_SILVER","F_GLASS_DARK","F_PANEL_GREEN","F_TILE_WHITE","F_OFFICE_RIBBON","F_GLASS_TEAL"]):ji(e,Y0),h=n?T.G_LOBBY:T[e.pick(["G_SHOP","G_RESTAURANT","G_SHOP"])],u=a+(i-1)*r;n?ze(s,o,0,u,Ti(s,t.front,c,{g:h,gh:a,fh:r,bay:4,groundSides:!0})):op(s,t,o,u,a,r,i,Ti(s,t.front,c,{g:h,gh:a,fh:r,bay:3.4,groundSides:!0})),s.signage=n?.5:1,Pc(s,e,u)},dept(s,t,e){let n=e.int(7,10),i=4.2,r=5.5,a=ti(t,t.front,.5,.5,.5);s.fp=a,s.floors=n,s.fh=i;let o=ji(e,["F_BLANK","F_PANEL_GREEN","F_TILE_WHITE","F_GLASS_SILVER","F_TILE_BEIGE"]),c=r+(n-1)*i;ze(s,a,0,c,Ti(s,t.front,o,{g:T.G_LOBBY,gh:r,fh:i,bay:4.2,groundSides:!0,side:o})),s.signage=1,Pc(s,e,c,!0)},office(s,t,e){let n=s.dt==="towers"?e.int(10,22):s.dt==="harbor"?e.int(4,9):e.int(7,16)+(s.nearStation?e.int(0,5):0),i=3.8,r=5,a=ti(t,t.front,e.range(1,3),.8,.8);s.fp=a,s.floors=n,s.fh=i;let o=ji(e,nv),c=r+(n-1)*i,h=Ti(s,t.front,o,{g:T.G_LOBBY,gh:r,fh:i,bay:3.2,allSides:!0});if(e.chance(.35)&&n>9){let u=r+(n-e.int(2,4))*i;ze(s,a,0,u,h);let f=rp(a,Math.min(3,(a.x1-a.x0)*.12),Math.min(3,(a.z1-a.z0)*.12));ze(s,f,u,c,Ti(s,t.front,o,{gh:0,fh:i,bay:3.2,allSides:!0}))}else ze(s,a,0,c,h);s.signage=.3,s.company=e.chance(.55),s.plaza=!0},tower(s,t,e){let n=s.dt==="towers"?e.int(28,58):e.int(24,42),i=4,r=ti(t,t.front,3,2,2);s.fp=r,s.floors=n,s.fh=i;let a=ji(e,iv),o=e.int(3,5),c=5.5+(o-1)*i;ze(s,r,0,c,Ti(s,t.front,ji(e,["F_GLASS_DARK","F_OFFICE_GRID","F_TILE_BEIGE","F_GLASS_SILVER"]),{g:T.G_LOBBY,gh:5.5,fh:i,bay:3.6,allSides:!0,groundSides:!0}));let h=r.x1-r.x0,u=r.z1-r.z0,f=Math.min(h-6,e.range(24,42)),l=Math.min(u-6,e.range(24,42)),d=(r.x0+r.x1)/2+e.range(-1,1)*(h-f)*.25,m=(r.z0+r.z1)/2+e.range(-1,1)*(u-l)*.25,p={x0:d-f/2,x1:d+f/2,z0:m-l/2,z1:m+l/2},x=c+(n-o)*i,g=Ti(s,t.front,a,{gh:0,fh:i,bay:3.2,allSides:!0});if(e.chance(.4)){let _=c+Math.floor((n-o)*e.range(.55,.75))*i;ze(s,p,c,_,g);let v=rp(p,f*.12,l*.12);ze(s,v,_,x,Ti(s,t.front,a,{gh:0,fh:i,bay:3.2,allSides:!0})),s.crown=v}else ze(s,p,c,x,g),s.crown=p;s.top=x,s.helipad=e.chance(.4),s.company=e.chance(.4),s.plaza=!0,s.avLights=!0},apartment(s,t,e){let n=s.dt==="residential"?e.int(3,6):s.dt==="oldtown"?e.int(3,5):e.int(4,10),i=3,r=ti(t,t.front,e.range(.8,2),.6,.4);s.fp=r,s.floors=n,s.fh=i;let a=Gt.forRect(r,t.front);s.frame={W:a.W,D:a.D},s.corrFront=e.chance(.75);let o=1.5,c=1.1,h=n*i,u=a.W,f=a.D,l=u>12?2.6:0;s.stairW=l;let d=s.corrFront,m=d?-o:-0,p=d?-f+c:-f+o,x=d?m:-c,g=d?m:x,_=p,v=d?T.F_APT_CORRIDOR:T.F_APT_BALCONY,y=d?T.F_APT_BALCONY:T.F_APT_CORRIDOR,b=e.pick(["#ffffff","#f4ece0","#e8e8ee","#efe4dc","#e0e4e0"]);s.tint=b;let S=(R,L,N,P)=>a.rect(R,L,N,P),M={L:T.F_APT_PLAIN,g:-1,gh:0,bay:3,fh:i},w={L:v,g:-1,gh:0,bay:3,fh:i},A={L:y,g:-1,gh:0,bay:3,fh:i},E=R=>ks(t.front,R,A,M,M);l>0&&d?(ze(s,S(0,_,u-l,g),0,h,E(w),T.ROOF_CONCRETE,{tint:b}),ze(s,S(u-l,_,u,-o-3.6),0,h,E(M),T.ROOF_CONCRETE,{tint:b})):ze(s,S(0,_,u,g),0,h,E(w),T.ROOF_CONCRETE,{tint:b}),s.local={corr:o,bal:c,zf:g,zb:_}},apaato(s,t,e){let i=ti(t,t.front,e.range(1.4,2.2),.5,.6);s.fp=i,s.floors=2,s.fh=2.8;let r=Gt.forRect(i,t.front),a=r.W,o=r.D;s.frame={W:a,D:o};let c=e.pick(["#e8dcc8","#f0ece4","#d8cfc0","#e6e0d0","#c8b8a0","#dfe4e8"]);s.tint=c;let h={L:T.F_APT_CORRIDOR,g:-1,gh:0,bay:3,fh:2.8},u={L:T.F_HOUSE_BEIGE,g:-1,gh:0,bay:3,fh:2.8},f={L:T.F_HOUSE_WHITE,g:-1,gh:0,bay:3,fh:2.8};ze(s,r.rect(0,-o,a,-1.3),0,2.8*2,ks(t.front,h,f,u,u),T.ROOF_METAL,{tint:c,roofH:0}),s.local={corr:1.3}},house(s,t,e){let i=t.x1-t.x0,r=t.z1-t.z0,a=ti(t,t.front,e.range(1.2,2.5),Math.min(.9,i*.08),Math.min(1.2,r*.1)),o=Gt.forRect(a,t.front),c=Math.min(o.W,e.range(7,11)),h=Math.min(o.D,e.range(7,11)),u=e.range(0,o.W-c),f=o.rect(u,-h,u+c,0);s.fp=f,s.floors=2,s.fh=2.8;let d={L:T[e.pick(["F_HOUSE_WHITE","F_HOUSE_BEIGE","F_HOUSE_WHITE","F_HOUSE_DARK","F_HOUSE_BEIGE"])],g:-1,gh:0,bay:3.5,fh:2.8},m=T[e.pick(["ROOF_TILE_GREY","ROOF_TILE_BLUE","ROOF_TILE_BROWN","ROOF_TILE_GREY","ROOF_METAL"])],p=e.pick(["#ffffff","#f8f0e4","#eef0f2","#f4e8d8","#e8eef0"]),x=e.range(1.6,2.6);ze(s,f,0,2.8*2,{n:d,e:d,s:d,w:d},m,{pitched:e.chance(.55)?"hip":"gable",roofH:x,tint:p}),s.wallRect={x0:t.x0+.2,z0:t.z0+.2,x1:t.x1-.2,z1:t.z1-.2},s.yard=!0},machiya(s,t,e){let i=ti(t,t.front,e.range(.2,.8),.15,.5);s.fp=i,s.floors=2,s.fh=3;let r={L:T.F_WOOD_MACHIYA,g:T.G_WOODSHOP,gh:3.2,bay:3,fh:3},a={L:T.F_HOUSE_BEIGE,g:-1,gh:0,bay:3,fh:3};ze(s,i,0,3.2+3,ks(t.front,r,a,a,a),T.ROOF_TILE_GREY,{pitched:"gableFront",roofH:e.range(1.6,2.2),tint:"#ffffff"}),s.lanterns=!0},izakaya(s,t,e){let i=ti(t,t.front,e.range(0,.4),.15,.3);s.fp=i,s.floors=e.int(2,3),s.fh=3;let r=ji(e,["F_TILE_BROWN","F_TILE_GREY","F_HOUSE_DARK","F_WOOD_MACHIYA","F_TILE_WHITE","F_COMMERCIAL"]),a=T[e.pick(["G_RESTAURANT","G_WOODSHOP","G_RESTAURANT"])],o=3.4+(s.floors-1)*3;ze(s,i,0,o,Ti(s,t.front,r,{g:a,gh:3.4,fh:3,bay:3,groundSides:!0})),s.lanterns=!0,s.signage=.8,Pc(s,e,o,!1,!0)},konbini(s,t,e){let n=Gt.forRect(t,t.front),i=Math.min(n.W-.6,20),r=Math.min(n.D-.6,15),a=n.D-r>7,o=n.rect((n.W-i)/2,-n.D+.3,(n.W+i)/2,-n.D+.3+r);s.fp=o,s.floors=1,s.fh=4.5;let c=e.pick(xc);s.konbini=c;let h={L:T.G_KONBINI,g:-1,gh:0,bay:4,fh:4.5},u={L:T.PAINT,g:-1,gh:0,bay:4,fh:4.5};ze(s,o,0,4.5,ks(t.front,h,u,u,u),T.ROOF_CONCRETE,{tint:"#f4f4f4"}),s.park=a},warehouse(s,t,e){let n=ti(t,t.front,e.range(4,10),2,2);s.fp=n,s.floors=1,s.fh=10;let i=e.range(9,15),r={L:T.CORRUGATED,g:T.G_GARAGE,gh:5,bay:6,fh:5},a={L:T.CORRUGATED,g:-1,gh:0,bay:6,fh:5},o=e.pick(["#d0d8dc","#c8b8a0","#a8b8c8","#d8d0c0","#b0c0b8"]);ze(s,n,0,i,ks(t.front,r,a,a,a),T.ROOF_METAL,{tint:o}),s.containers=e.chance(.6)},parking(s,t,e){s.fp={x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1},s.floors=0,s.parking=!0;let n=new Lt(s.seed^31388),i=t.front==="n"||t.front==="s",r=i?t.x1-t.x0:t.z1-t.z0,a=i?t.z1-t.z0:t.x1-t.x0,o={neon:.45,mixed:.3,office:.4,entertainment:.4,upscale:.3,towers:.3}[s.dt];if(o&&r>=6&&r<=12&&a>=7&&n.chance(o)){let c=ti(t,t.front,1.6,.4,.4);s.fp=c,s.parking=!1,s.towerPark=!0,s.fh=2.4,s.floors=Math.round(n.range(16,26)/2.4);let h=s.floors*2.4+1.2,u={L:T.LOUVER,g:T.G_GARAGE,gh:3.2,bay:Math.max(3,r-.8),fh:2.4},f={L:T.LOUVER,g:-1,gh:0,bay:3,fh:2.4};ze(s,c,0,h,ks(t.front,u,f,f,f),T.ROOF_METAL,{tint:n.pick(["#b8bcc0","#c8c4b8","#9aa4ac","#d0d0cc"])})}},garden(s,t,e){s.fp={x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1},s.floors=0,s.garden=!0},shrine(s,t,e){s.fp={x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1},s.floors=0,s.shrine=!0}};function ks(s,t,e,n,i){switch(s){case"s":return{s:t,n:e,w:n,e:i};case"n":return{n:t,s:e,e:n,w:i};case"e":return{e:t,w:e,s:n,n:i};default:return{w:t,e,n,s:i}}}function Pc(s,t,e,n=!1,i=!1){let r=s.signage||0,a=Gt.forRect(s.fp,s.front);s.F=a;let o=new Lt(s.seed^7893),c=s.dt==="neon"||s.dt==="entertainment"||s.dt==="upscale"||s.dt==="office"||s.dt==="towers",h=-1;if(!i&&t.chance(.75*r)&&e>9){let u=Math.min(e-.5,4.5+t.range(6,18)),f=t.chance(.5)?.6:a.W-.6,l={kind:"vsign",x:f,z:0,y0:4.4,y1:u,w:n?2.2:t.range(1.1,1.6),out:n?1.8:1.3,e:t.next(),col:t.pick(up)};s.farSigns.push(l),h=f,c&&o.chance(.32)&&(l.led=!0,s.screens.push({F:a,kind:"vled",blade:!0,x:f,z0:.15,z1:.15+l.out,y0:l.y0,h:u-l.y0}))}if(!i&&t.chance((n?.7:.35)*r)&&a.W>6){let u=Math.min(a.W-1,n?16:t.range(6,11)),f={kind:"roof",x:a.W/2,z:-1.5,y0:e+1.2,w:u,hgt:u*.5,e:t.next()};s.farSigns.push(f),o.chance(c?.45:.2)&&(f.led=!0,s.screens.push({F:a,kind:"video",x:f.x,z:f.z+.02,y0:f.y0,w:f.w,h:f.hgt}))}if(!i&&c&&e>12&&o.chance(.3*r)){let u=o.range(1,1.8),f=h>a.W/2||h<0&&o.chance(.5)?u/2+.4:a.W-u/2-.4;a.W>5&&s.screens.push({F:a,kind:"vled",x:f,z:.18,y0:5,w:u,h:Math.min(e-6,o.range(6,15))})}if(!i&&(c||s.dt==="mixed")&&a.W>6&&e>8&&o.chance(.22*Math.max(.4,r))&&s.screens.push({F:a,kind:"ticker",x:a.W/2,z:.2,y0:(s.type==="dept"?5.5:4.2)+.25,w:Math.min(a.W-1,o.range(4,12)),h:.55}),(c||s.dt==="mixed")&&o.chance(.3*Math.max(.5,r))&&s.screens.push({F:a,kind:"small",x:.75,z:.22,y0:.75,w:.62,h:1.1}),t.chance(.85*r)){let u=Math.min(s.floors-1,t.int(1,6));for(let f=0;f<u;f++){if(t.chance(.3))continue;let l=4.4+f*(s.fh||3.3)+.5;if(l+1>e)break;s.farSigns.push({kind:"hsign",x:a.W/2,z:.12,y0:l,w:Math.min(a.W-1,t.range(3,7)),hgt:t.range(.8,1.2),e:t.next()})}}if(n&&t.chance(.6)){let u=Math.min(a.W-2,t.range(10,18));s.screens.push({F:a,x:a.W/2,y0:Math.max(6,e*.45),w:u,h:u*.56})}else if(!i&&c&&s.nearStation&&a.W>11&&e>18&&o.chance(.3)){let u=Math.min(a.W-2,o.range(7,12));s.screens.push({F:a,x:a.W/2,y0:Math.max(7,e*o.range(.4,.6)),w:u,h:u*.56})}}function xp(s,t){let e=1+s.seed%389,n=1+(s.seed>>>9)%47;s.shells.forEach((i,r)=>{let a=i.tint||"#ffffff";t.reset().hex(a);let o=s.occ,c=[0,1,2,3].map(h=>[e+h*97+r*13,n+r*7]);if(i.rc&&!i.pitched){$d(t,i,o,c);return}if(Lc(t,i.x1,i.z0,i.x0,i.z0,i,i.f.n,o,c[0]),Lc(t,i.x1,i.z1,i.x1,i.z0,i,i.f.e,o,c[3]),Lc(t,i.x0,i.z1,i.x1,i.z1,i,i.f.s,o,c[2]),Lc(t,i.x0,i.z0,i.x0,i.z1,i,i.f.w,o,c[1]),i.pitched){t.mat(i.roof).hex("#ffffff");let h=i.x1-i.x0,u=i.z1-i.z0;i.pitched==="hip"?t.hipRoof(i.x0,i.z0,i.x1,i.z1,i.y1,i.roofH,.5,2.5):i.pitched==="gableFront"?t.gableRoof(i.x0,i.z0,i.x1,i.z1,i.y1,i.roofH,s.front==="n"||s.front==="s",.6,2.5,T.F_BLANK_DARK):t.gableRoof(i.x0,i.z0,i.x1,i.z1,i.y1,i.roofH,h>u,.5,2.5,i.f.n.L)}else t.mat(i.roof).hex("#ffffff").flat(i.x0,i.z0,i.x1,i.z1,i.y1,6)}),ep(s,t)}function Lc(s,t,e,n,i,r,a,o,c=[0,0]){if(!a)return;let h=Math.hypot(n-t,i-e);if(h<.05)return;let u=r.y0,f=r.y1;if(a.g>=0&&a.gh>0){let p=Nn[a.g],x=Math.max(1,Math.round(h/4));if(s.mat(a.g,0,0,1),s.wall(t,e,n,i,u,Math.min(f,u+a.gh),0,0,x/(p.bays||1),1),u+=a.gh,u>=f-.01)return}let l=Nn[a.L];s.mat(a.L,0,0,o);let[d,m]=c;if(l.bays){let p=Math.max(1,Math.round(h/a.bay)),x=(f-u)/(a.fh*l.floors);s.wall(t,e,n,i,u,f,d,m,d+p/l.bays,m+x)}else{let p=l.tile||4;s.wall(t,e,n,i,u,f,d,m+u/p,d+h/p,m+f/p)}}function _p(s,t,e){if(!s.farSigns.length)return;let n=s.F,i=new Lt(s.seed+77);for(let r of s.farSigns){let a=i.range(.05,.6);if(r.kind==="vsign"){let o=St.vsign,c=o[Math.floor(r.e*o.length)],h=r.y1-r.y0,u=Math.min(r.w,h/4.2);n.use(t).mat(0,3,0,a).white(),r.led?(n.use(e).mat(T.METAL).hex("#151518"),e.box(r.x-.025,r.y0,.15,r.x+.025,r.y1,.15+r.out)):t.sign(r.x,r.y0,r.out/2+.15,r.out,h,En/2,c,!0,!1),n.use(e).mat(T.METAL).hex("#2a2a2e"),e.box(r.x-.08,r.y0-.1,0,r.x+.08,r.y1+.1,.2),e.box(r.x-.12,r.y0-.25,.1,r.x+.12,r.y0,r.out+.25),e.box(r.x-.12,r.y1,.1,r.x+.12,r.y1+.25,r.out+.25)}else if(r.kind==="roof"){let o=St.billboard[Math.floor(r.e*St.billboard.length)];n.use(t).mat(0,1.6,0,a).white(),r.led||t.sign(r.x,r.y0,r.z,r.w,r.hgt,0,o,!1),n.use(e).mat(T.METAL).hex("#4a4c50"),e.box(r.x-r.w/2-.1,r.y0-.2,r.z-.25,r.x+r.w/2+.1,r.y0+r.hgt+.2,r.z-.02);for(let c=0;c<=3;c++){let h=r.x-r.w/2+r.w*c/3;e.box(h-.1,r.y0-1.3,r.z-1.6,h+.1,r.y0+r.hgt,r.z-1.4),e.beam(h,r.y0-1.2,r.z-1.5,h,r.y0+r.hgt*.8,r.z-.3,.08,.08)}e.beam(r.x-r.w/2,r.y0-.4,r.z-1.5,r.x+r.w/2,r.y0-.4,r.z-1.5,.12,.12)}else if(r.kind==="hsign"){let o=St.hsign[Math.floor(r.e*St.hsign.length)],c=Math.min(r.w,r.hgt*o.aspect);n.use(t).mat(0,2.2,0,a).white(),t.sign(r.x,r.y0,r.z,c,c/o.aspect,0,o,!1),n.use(e).mat(T.METAL).hex("#202024"),e.box(r.x-c/2-.08,r.y0-.08,0,r.x+c/2+.08,r.y0+c/o.aspect+.08,r.z-.01)}}e.reset(),t.reset()}function vp(s,t){let e=new Lt(s.seed);t.rng=e,t.curB=s;let n=yp[s.type];if(n&&n(s,t,e),s.farSigns.length&&s.F){let i=s.F;for(let r of s.farSigns){let a=Ct(r.col||e.pick(up));if(r.kind==="vsign")i.light(t,r.x,(r.y0+r.y1)/2,r.out/2+.2,a,2.6,12,.3,{pool:3.5,halo:0,poolI:.35,groundY:.18}),t.gb.wallPool(i.wx(r.x,.02),(r.y0+r.y1)/2,i.wz(r.x,.02),Math.sin(i.yaw),Math.cos(i.yaw),3.2,r.y1-r.y0+2,a,.18,.3);else if(r.kind==="roof"){for(let o=0;o<3;o++){let c=r.x-r.w/2+r.w*(o+.5)/3;i.use(t.mb).mat(T.WHITE,2.5,0,.3).hex("#fff2d0").box(c-.15,r.y0-.9,r.z+.6,c+.15,r.y0-.7,r.z+.9)}t.mb.reset()}}}}function Us(s,t,e=1,n="#c8c4bc"){np(s,t,e,n),t.hasParapet=!0}function Bs(s,t,e,n=1){ip(s,s.curB,t,e,n)}function lp(s,t,e,n,i){let r=Gt.forRect(e,t.front),a=s.mb;for(let o=0;o<i;o++){let c=n.chance(.5),h=-n.range(1.2,Math.max(1.3,r.D-1.2)),u=n.range(3.5,Math.max(4,e.y1-2)),f=c?0:r.W,l=r.yaw+(c?-En/2:En/2),d=r.wx(f,h),m=r.wz(f,h);X0(a,d,u,m,l),a.at(d,u,m,l).mat(T.METAL).hex("#6a6e72"),a.box(-.36,-.06,0,-.3,0,.34).box(.3,-.06,0,.36,0,.34),a.beam(-.33,-.45,.01,-.33,-.04,.32,.04,.04).beam(.33,-.45,.01,.33,-.04,.32,.04,.04),a.mat(T.PAINT).hex("#ddd6c4"),a.box(.46,.1,0,.58,.3,.1).box(.48,.3-u,0,.58,.3,.09),a.reset()}}function av(s,t,e,n,i,r,a){let o=s.mb;t.use(o).mat(T.PAINT).hex(a),o.quad(e,i,0,n,i,0,n,i-.5,r,e,i-.5,r,0,0,1,1),o.quad(n,i,0,e,i,0,e,i-.5,r,n,i-.5,r,0,0,1,1),o.box(e,i-.8,r-.02,n,i-.5,r,{top:!1}),o.reset()}function Za(s,t,e,n,i=4){let r=e.W;if(r<3)return;let a=St.hsign[Math.floor(n.next()*St.hsign.length)],o=Math.min(r-.4,(i-3.2)*a.aspect*1.4,8),c=o/a.aspect;e.use(s.sb).mat(0,2,0,n.range(0,.4)).white().sign(r/2,i-c-.15,.06,o,c,0,a,!1),s.sb.reset(),n.chance(.55)&&av(s,e,.2,r-.2,i-c-.25,1.2,n.pick(["#c8282a","#1f5aa8","#2a7a3a","#e8e0d0","#d8a020","#3a3a3a","#a0522d"]));let h=Ct(n.pick(["#fff0dc","#ffe8c0","#ffffff"]));e.light(s,r/2,2.4,.8,h,2.2,8,0,{pool:Math.min(5,r*.45),halo:0,poolI:.55,pz:0,sx:1.3,sz:.8}),e.use(s.mb).mat(T.CONCRETE).hex("#9a9890").box(.3,0,0,r-.3,.12,.6),s.mb.reset()}function cp(s,t,e,n,i,r,a){let o=Math.max(1,Math.floor((n-e)/1.6));for(let c=0;c<o;c++){let h=e+(n-e)*(c+.5)/o;Fn(s,t.wx(h,.45),i,t.wz(h,.45),a,r.range(.8,1.1))}t.use(s.mb).mat(T.WOOD).hex("#3a2818").box(e,i+.7,.4,n,i+.78,.5),s.mb.reset()}var yp={pencil(s,t,e){let n=s.shells[0],i=Gt.forRect(s.fp,s.front);if(n.y1>9&&Us(t,n),Bs(t,n,e),lp(t,s,n,e,e.int(1,4)),Za(t,s,i,e,4),s.lot.corner&&Za(t,s,Gt.forRect(s.fireStair?n:s.fp,hp(s)),e,4),s.fireStair&&fp(t,s),e.chance(.4)&&k0(t,i.wx(.4,1.2),i.wz(.4,1.2),i.yaw),e.chance(.25)&&vs(t,i.wx(i.W-.6,.85),i.wz(i.W-.6,.85),i.yaw,e.int(1,2)),e.chance(.5)){let r=St.vsign[Math.floor(e.next()*St.vsign.length)];i.use(t.sb).mat(0,2.2,0,.2).white().sign(i.W*.75,.1,1,.4,1.3,0,r,!0,!1),t.sb.reset()}if(s.hotel){i.use(t.mb).mat(T.WHITE,3,0,.1).hex(e.pick(["#ff4fd8","#a04fff","#ff6a8a"]));for(let r=6;r<n.y1-1;r+=3.3)t.mb.box(0,r,.02,i.W,r+.12,.12);t.mb.reset()}s.dt==="entertainment"&&e.chance(.4)&&cp(t,i,.4,Math.min(i.W-.4,4),2.6,e,.15)},hotel(s,t,e){yp.pencil(s,t,e)},commercial(s,t,e){let n=s.shells[0],i=Gt.forRect(s.fp,s.front);if(Us(t,n),Bs(t,n,e),Za(t,s,i,e,n.f[s.front].gh||4.2),s.lot.corner&&Za(t,s,Gt.forRect(s.fireStair?n:s.fp,hp(s)),e,4.2),s.fireStair&&fp(t,s),s.dt==="upscale"){i.use(t.mb).mat(T.WHITE,1.4,0,.1).hex(e.pick(["#fff4e0","#e0f0ff","#ffe0c0"]));for(let r=1;r<i.W-.5;r+=e.range(2.5,4))t.mb.box(r-.08,5,0,r+.08,n.y1-.5,.25);t.mb.reset()}lp(t,s,n,e,e.int(0,3))},dept(s,t,e){let n=s.shells[0],i=Gt.forRect(s.fp,s.front);Us(t,n,1.2),Bs(t,n,e,.5);let r=Math.floor(i.W/7);for(let a=0;a<r;a++){let o=St.billboard[Math.floor(e.next()*St.billboard.length)],c=(a+.5)/r*i.W;i.use(t.sb).mat(0,1.4,0,.2).white();let h=Math.min(14,n.y1-9);h>4&&t.sb.sign(c,7,.15,h/1.9,h,0,{u0:o.u0,v0:o.v0,u1:o.u0+(o.u1-o.u0)*.5,v1:o.v1},!1)}t.sb.reset(),Za(t,s,i,e,5.5),i.use(t.mb).mat(T.METAL).hex("#30343a").box(i.W*.3,4.2,0,i.W*.7,4.5,3),t.mb.mat(T.WHITE,2.5,0,0).hex("#fff4e0").box(i.W*.32,4.18,.2,i.W*.68,4.2,2.8,{top:!1,bottom:!0}),t.mb.reset(),i.light(t,i.W/2,4,1.8,Cr,3,12,0,{pool:5,halo:0,poolI:.6})},office(s,t,e){let n=s.shells[s.shells.length-1],i=Gt.forRect(s.fp,s.front);if(Us(t,n,1.2,"#b8bcc0"),Bs(t,n,e,.6),s.company&&n.x1-n.x0>12){let c=St.company[Math.floor(e.next()*St.company.length)],h=Gt.forRect(n,s.front),u=Math.min(h.W-2,14);h.use(t.sb).mat(0,2,0,.2).white().sign(h.W/2,n.y1+1.4,0,u,u/c.aspect,0,c,!1),t.sb.reset(),h.use(t.mb).mat(T.METAL).hex("#3a3c40").box(h.W/2-u/2,n.y1,-.3,h.W/2+u/2,n.y1+1.4,-.1),t.mb.reset()}i.use(t.mb).mat(T.METAL).hex("#4a5058").box(i.W*.35,4.3,0,i.W*.65,4.55,2.5),t.mb.mat(T.WHITE,2.2,0,0).hex("#fff8ec").box(i.W*.37,4.28,.2,i.W*.63,4.3,2.3,{top:!1,bottom:!0}),t.mb.reset(),i.light(t,i.W/2,4.2,1.5,Cr,2.6,10,0,{pool:4,halo:0});let r=s.lot,o=Gt.forRect(r,s.front).D-i.D;for(let c of[1.5,i.W-1.5])dn(t,i.wx(c,1.6),i.wz(c,1.6),"zelkova",.8)},tower(s,t,e){let n=s.shells[0];Us(t,n,1.1,"#b8bcc0");let i=s.shells[s.shells.length-1];Us(t,i,1.5,"#9aa0a8");let r=s.crown,a=(r.x0+r.x1)/2,o=(r.z0+r.z1)/2,c=t.mb;s.helipad?(c.reset().mat(T.CONCRETE).hex("#5a5e62").cyl(a,i.y1,o,Math.min(r.x1-r.x0,r.z1-r.z0)*.38,Math.min(r.x1-r.x0,r.z1-r.z0)*.38,.15,16,1),c.mat(T.WHITE).hex("#e8e8e8").box(a-2.5,i.y1+.16,o-.4,a+2.5,i.y1+.17,o+.4),c.box(a-2.5,i.y1+.16,o-3,a-1.7,i.y1+.17,o+3),c.box(a+1.7,i.y1+.16,o-3,a+2.5,i.y1+.17,o+3)):(c.reset().mat(T.F_BLANK_DARK).hex("#9aa0a8").box(a-6,i.y1,o-5,a+6,i.y1+6,o+5,{tile:4,topLayer:T.ROOF_CONCRETE}),c.mat(T.METAL).hex("#b0b4b8").cyl(a,i.y1+6,o,.3,.08,18,6,1)),c.reset();let h=Gt.forRect(n,s.front);for(let u=2;u<h.W-2;u+=e.range(6,10))dn(t,h.wx(u,2),h.wz(u,2),e.chance(.3)?"cherry":"zelkova",.9);Qn(c,h.wx(h.W/2-4,1.5),h.wz(h.W/2-4,1.5),h.yaw),Qn(c,h.wx(h.W/2+4,1.5),h.wz(h.W/2+4,1.5),h.yaw),h.use(c).mat(T.METAL).hex("#4a5058").box(h.W*.4,5,0,h.W*.6,5.3,3),c.mat(T.WHITE,2.4,0,0).hex("#fff8ec").box(h.W*.42,4.98,.2,h.W*.58,5,2.8,{top:!1,bottom:!0}),c.reset(),h.light(t,h.W/2,4.8,1.5,Cr,3,12,0,{pool:5,halo:0}),Bs(t,n,e,.3)},apartment(s,t,e){lv(s,t,e)},apaato(s,t,e){cv(s,t,e)},house(s,t,e){hv(s,t,e)},machiya(s,t,e){let n=s.shells[0],i=Gt.forRect(s.fp,s.front),r=t.mb;i.use(r).mat(T.ROOF_TILE_GREY).hex("#ffffff"),r.quad(-.1,3.5,0,i.W+.1,3.5,0,i.W+.1,3.1,1,-.1,3.1,1,0,0,i.W/2.5,.4),r.mat(T.WOOD).hex("#3a2818").box(-.1,3,.9,i.W+.1,3.12,1.05),r.reset();let a=St.kanban[Math.floor(e.next()*St.kanban.length)],o=Math.min(i.W-.6,3.2);i.use(t.sb).mat(0,.9,0,.3).white().sign(i.W/2,3.65,.08,o,o/a.aspect,0,a,!1),t.sb.reset();let c=e.int(1,2);for(let h=0;h<c;h++){let u=c===1?e.chance(.5)?.6:i.W-.6:h?i.W-.6:.6;Fn(t,i.wx(u,.6),2.05,i.wz(u,.6),e.range(0,.3),e.range(.9,1.3))}e.chance(.4)&&Pr(r,i.wx(i.W*.3,.5),i.wz(i.W*.3,.5),1.1,e),e.chance(.3)&&Qn(r,i.wx(i.W/2,.6),i.wz(i.W/2,.6),i.yaw),e.chance(.35)&&k0(t,i.wx(i.W-.3,1.1),i.wz(i.W-.3,1.1),i.yaw),i.light(t,i.W/2,2.2,.8,Cr,1.6,7,.1,{pool:2.6,halo:0,poolI:.5})},izakaya(s,t,e){let n=s.shells[0],i=Gt.forRect(s.fp,s.front);n.y1>7&&Us(t,n,.8),Bs(t,n,e,.5),cp(t,i,.3,i.W-.3,2.55,e,e.range(0,.3));let r=St.hsign[Math.floor(e.next()*St.hsign.length)],a=Math.min(i.W-.4,4);if(i.use(t.sb).mat(0,2,0,.15).white().sign(i.W/2,3.45,.06,a,a/r.aspect,0,r,!1),t.sb.reset(),e.chance(.5)){let o=St.vsign[Math.floor(e.next()*St.vsign.length)];i.use(t.sb).mat(0,2.4,0,.1).white().sign(i.W-.5,.1,.9,.35,1.4,0,o,!0,!1),t.sb.reset()}if(e.chance(.4)){i.use(t.mb).mat(T.PAINT).hex(e.pick(["#d8262e","#f2c21a","#1d5fbf"]));for(let o=0;o<e.int(1,4);o++)t.mb.box(.3,o*.32,.3,.75,o*.32+.3,.65);t.mb.reset()}i.light(t,i.W/2,2.4,.8,Ct("#ffb070"),1.8,7,.1,{pool:2.8,halo:0,poolI:.55})},konbini(s,t,e){fv(s,t,e)},warehouse(s,t,e){let n=s.shells[0],i=Gt.forRect(s.fp,s.front),r=t.mb;for(let a=4;a<i.W-2;a+=12)i.use(r).mat(T.WHITE,3,0,.1).hex("#ffcf80").box(a-.3,6.2,0,a+.3,6.5,.5),r.reset(),i.light(t,a,6,1,Ct("#ffb060"),2.4,14,.1,{pool:5,halo:.5});if(s.containers){let a=s.lot,o=Gt.forRect(a,s.front),c=["#b83a2a","#2a5a9a","#3a8a4a","#d8a020","#7a3a7a","#5a6a7a","#c86a2a"];if(o.D-i.D>6)for(let u=0;u<Math.floor((o.W-4)/3);u++){if(e.chance(.3))continue;let f=e.int(1,3);for(let l=0;l<f;l++){o.use(r).mat(T.CORRUGATED).hex(e.pick(c));let d=2+u*3,m=-2;r.box(d,l*2.6,m-6.1,d+2.45,l*2.6+2.6,m,{tile:3}),o.box(t,d,l*2.6,m-6.1,d+2.45,l*2.6+2.6,m,2)}}r.reset()}},parking(s,t,e){s.towerPark?uv(s,t,e):dv(s,t,e)},garden(s,t,e){let n=s.fp;t.mb.reset().mat(T.GRASS,0,1).hex("#ffffff").flat(n.x0,n.z0,n.x1,n.z1,.05,4);let r=Math.max(1,Math.floor((n.x1-n.x0)*(n.z1-n.z0)/40));for(let a=0;a<r;a++){let o=e.range(n.x0+1,n.x1-1),c=e.range(n.z0+1,n.z1-1);e.chance(.5)?dn(t,o,c,e.pick(["zelkova","cherry","maple","pine"]),e.range(.6,.9)):dn(t,o,c,"bush",e.range(.8,1.4))}ov(t,n,"#6a6e72")},shrine(s,t,e){mv(s,t,e)}};function hp(s){let t=s.lot.touch;for(let e of["e","w","n","s"])if(t[e]&&e!==s.front&&e!==dp[s.front])return e;return s.front}function ov(s,t,e){let n=s.mb;n.reset().mat(T.METAL).hex(e);let i=1.1;n.box(t.x0,i-.06,t.z0,t.x1,i,t.z0+.05).box(t.x0,i-.06,t.z1-.05,t.x1,i,t.z1),n.box(t.x0,i-.06,t.z0,t.x0+.05,i,t.z1).box(t.x1-.05,i-.06,t.z0,t.x1,i,t.z1);for(let r=t.x0;r<=t.x1;r+=2)n.box(r-.03,0,t.z0,r+.03,i,t.z0+.05),n.box(r-.03,0,t.z1-.05,r+.03,i,t.z1);for(let r=t.z0;r<=t.z1;r+=2)n.box(t.x0,0,r-.03,t.x0+.05,i,r+.03),n.box(t.x1-.05,0,r-.03,t.x1,i,r+.03);n.mat(T.GRATING).hex("#8a8e92"),n.box(t.x0,.1,t.z0,t.x1,i-.06,t.z0+.02,{top:!1}),n.reset()}function lv(s,t,e){let n=Gt.forRect(s.fp,s.front),i=n.W,r=n.D,a=t.mb,o=s.fh,c=s.floors,h=c*o,{corr:u,bal:f}=s.local,l=s.stairW,d=s.corrFront,m=s.tint,p=d?-u:-r,x=d?0:-r+u,g=d?0:-r,_=d?-.18:-r,v=d?0:-r+.18;for(let N=1;N<=c;N++){let P=N*o,U=N===c;n.use(a).mat(T.CONCRETE).hex(m);let G=U&&l?i-l:i;if(a.box(0,P-.22,p,i,P,x,{tile:3}),n.box(t,0,P-.22,p,i,P,x),a.mat(T.CONCRETE).hex(m).box(0,P,_,i,P+1.1,v,{tile:3}),n.box(t,0,P,_,i,P+1.1,v),a.box(0,P,p,.18,P+1.1,x),n.box(t,0,P,p,.18,P+1.1,x),l||(a.box(i-.18,P,p,i,P+1.1,x),n.box(t,i-.18,P,p,i,P+1.1,x)),!U)for(let O=3;O<G-1;O+=6)n.use(a).mat(T.WHITE,2.2,0,.05+e.next()*.1).hex("#fff6e0").box(O-.2,P+o-.3,(p+x)/2-.1,O+.2,P+o-.22,(p+x)/2+.1),n.light(t,O,P+o-.4,(p+x)/2,Ct("#fff0d0"),.9,5,.08,{pool:1.6,groundY:P+.02,halo:.3,haloI:.4})}for(let N=3;N<i-1;N+=6)n.use(a).mat(T.WHITE,2.2,0,.1).hex("#fff6e0").box(N-.2,o-.5,(p+x)/2-.1,N+.2,o-.42,(p+x)/2+.1),n.light(t,N,o-.6,(p+x)/2,Ct("#fff0d0"),1,5,.1,{pool:1.8,halo:.3,haloI:.4});if(l&&d){let N=i-l,P=i-l/2,U=i,G=-u,O=-u-2.4,W=O-1.2;for(let V=0;V<c;V++){let $=V*o,J=$+o/2,pt=$+o;n.use(a).mat(T.CONCRETE).hex("#bdb9b0"),Lr(a,N,P,G,O,$,J),n.ramp(t,N,O,P,G,$,J,"-z",1),a.box(N,J-.2,W,U,J,O,{tile:3}),n.box(t,N,J-.2,W,U,J,O),Lr(a,P,U,O,G,J,pt),n.ramp(t,P,O,U,G,J,pt,"+z",1),a.mat(T.CONCRETE).hex(m).box(P-.06,$,O,P+.06,pt,G),n.box(t,P-.06,Math.max($,J-1.6),O,P+.06,pt,G),n.use(a).mat(T.WHITE,2,0,.05).hex("#fff8e8").box(U-.25,J+2,W+.3,U-.1,J+2.15,W+.6),n.light(t,U-.6,J+1.9,W+.6,Ct("#fff4e0"),.8,4,.06,{pool:1.3,groundY:J+.02,halo:.25})}n.use(a).mat(T.CONCRETE).hex(m),a.box(U-.15,0,W,U,h+1.1,G,{tile:3}),n.box(t,U-.15,0,W,U,h+1.1,G),n.use(a).mat(T.METAL).hex("#8a9096"),q0(a,t,n,N,W,N,G,h,1.1),q0(a,t,n,N,W,U,W,h,1.1),q0(a,t,n,N,G,P,G,h,1.1)}let y=s.shells[0],b={x0:s.fp.x0,z0:s.fp.z0,x1:s.fp.x1,z1:s.fp.z1,y1:h};n.use(a).mat(T.ROOF_CONCRETE).hex("#ffffff"),d&&(a.box(0,h-.22,-u,l?i-l:i,h,0,{tile:6}),n.box(t,0,h-.22,-u,l?i-l:i,h,0),l&&(a.box(i-l,h-.22,-u,i,h,0,{tile:6}),n.box(t,i-l,h-.22,-u,i,h,0))),n.use(a).mat(T.CONCRETE).hex(m),a.box(0,h,-.2,i,h+1.1,0).box(0,h,-r,i,h+1.1,-r+.2),a.box(0,h,-r,.2,h+1.1,0).box(i-.2,h,-r,i,h+1.1,0),n.box(t,0,h,-.2,i,h+1.1,0),n.box(t,0,h,-r,i,h+1.1,-r+.2),n.box(t,0,h,-r,.2,h+1.1,0),n.box(t,i-.2,h,-r,i,h+1.1,0),Bs(t,{x0:s.fp.x0+1,z0:s.fp.z0+1,x1:s.fp.x1-1,z1:s.fp.z1-1,y1:h},e,.5);let S=d?-r:-f,M=d?-r+f:0,w=Math.max(1,Math.round((l&&d?i-l:i)/5.5)),A=(l&&d?i-l:i)/w,E=d?-r:0;for(let N=1;N<c;N++){let P=N*o;n.use(a).mat(T.CONCRETE).hex(m),a.box(0,P-.2,S,i,P,M,{tile:3}),n.box(t,0,P-.2,S,i,P,M);let U=e.chance(.6),G=d?-r:-.12,O=d?-r+.12:0;U?a.mat(T.CONCRETE).hex(m).box(0,P,G,i,P+1.05,O,{tile:3}):(a.mat(T.WHITE_GLOSS,0,Qt).hex("#8aa0b0").box(0,P+.1,G,i,P+1,O),a.mat(T.METAL).hex("#d8dcdf").box(0,P+1,G-.02,i,P+1.08,O+.02)),n.box(t,0,P,G,i,P+1.05,O);for(let W=0;W<=w;W++){let V=W*A;a.mat(T.CONCRETE).hex("#d8d4cc").box(V-.05,P,S,V+.05,P+o-.2,M)}for(let W=0;W<w;W++){let V=W*A;e.chance(.7)&&wc(a,n.wx(V+.6,d?-r+.85:-.4),P,n.wz(V+.6,d?-r+.85:-.4),n.yaw+(d?En:0)),e.chance(.45)&&Mp(a,n,V+1.4,V+A-.6,P+1.9,d?-r+.6:-.55,e),e.chance(.3)&&Pr(a,n.wx(V+A-.6,d?-r+.5:-.45),n.wz(V+A-.6,d?-r+.5:-.45),.8,e)}}a.reset();let R=e.int(2,6),L=.9;for(let N=0;N<R;N++)wi(a,n.wx(1+N*.7,L),n.wz(1+N*.7,L),n.yaw+En/2+e.range(-.1,.1),e.pick(["#c0c4c8","#2a2a2a","#c83030","#3050a0","#e8e8e0"]));{let N=new Lt(s.seed^1472),P=N.int(0,2);for(let U=0;U<P;U++)Ka(t,n.wx(1.3+(R+U)*.85,L),n.wz(1.3+(R+U)*.85,L),n.yaw+En/2+N.range(-.15,.15),N)}e.chance(.4)&&vs(t,n.wx(i-.8,.85),n.wz(i-.8,.85),n.yaw,1)}function fp(s,t){let e=t.fireStair,n=Gt.forRect(t.fp,t.front),i=s.mb,r=new Lt(t.seed^61926),a=n.D,o=1.1,c=-a+e.sd,h=-a,u=e.side==="r"?[e.xa,e.xa+e.sw/2]:[e.xa+e.sw/2,e.xb],f=e.side==="r"?[e.xa+e.sw/2,e.xb]:[e.xa,e.xa+e.sw/2],l=e.side==="r"?e.xb-.04:e.xa+.04,d=e.xa+e.sw/2,m=g=>g===0?0:e.gh+(g-1)*e.fh,p=e.floors-1;for(let g=0;g<p;g++){let _=m(g),v=m(g+1),y=(_+v)/2;n.use(i).mat(T.METAL).hex(e.col),Lr(i,u[0],u[1],c-o,h+o,_,y),n.ramp(s,u[0],h+o,u[1],c-o,_,y,"-z",1),i.mat(T.GRATING).hex(e.col).box(e.xa,y-.12,h,e.xb,y,h+o,{tile:1,bottom:!0}),n.box(s,e.xa,y-.12,h,e.xb,y,h+o),n.use(i).mat(T.METAL).hex(e.col),Lr(i,f[0],f[1],h+o,c-o,y,v),n.ramp(s,f[0],h+o,f[1],c-o,y,v,"+z",1),i.mat(T.GRATING).hex(e.col).box(e.xa,v-.12,c-o,e.xb,v,c,{tile:1,bottom:!0}),n.box(s,e.xa,v-.12,c-o,e.xb,v,c),n.use(i).mat(T.METAL).hex(e.col),i.beam(d,_-.12,c-o,d,y-.12,h+o,.06,.28),i.beam(d,y-.12,h+o,d,v-.12,c-o,.06,.28),i.pipe(d,_+.95,c-o,d,y+.95,h+o,.022,4),i.pipe(d,y+.95,h+o,d,v+.95,c-o,.022,4),i.pipe(d,_,c-o,d,_+.95,c-o,.02,4).pipe(d,y,h+o,d,y+.95,h+o,.02,4),n.box(s,d-.05,Math.max(_+.3,y-1.6),h+o,d+.05,v+1,c-o);let b=1;i.pipe(l,y+b,h+o,l,v+b,c-o,.025,5),i.pipe(l,y+b*.5,h+o,l,v+b*.5,c-o,.018,4),i.pipe(e.xa,y+b,h+.03,e.xb,y+b,h+.03,.025,5),i.pipe(l,y+b,h,l,y+b,h+o,.025,5),i.pipe(l,v+b,c-o,l,v+b,c,.025,5);for(let[M,w]of[[h+.03,y],[h+o,y],[c-o,v],[c-.05,v]])i.pipe(l,w,M,l,w+b,M,.022,4);let S=e.side==="r"?e.xa+.2:e.xb-1.1;i.mat(T.DOOR_STEEL).hex("#c8ccd0").box(S,v,c-.04,S+.9,v+2.05,c,{sides:1,top:!1}),i.mat(T.WHITE,2.2,0,.05+r.next()*.15).hex("#fff4e0").box(S+.35,v+2.25,c-.12,S+.55,v+2.4,c),i.reset(),n.light(s,S+.45,v+2.2,c-.4,Ct("#fff0d8"),.7,4,.05,{pool:1.2,groundY:v+.02,halo:.25}),n.use(i).mat(T.WHITE,2,ve).hex("#30c060").box(S+.95,v+1.9,c-.06,S+1.25,v+2.05,c),i.reset()}n.use(i).mat(T.METAL).hex(e.col);for(let g of[h+.06,c-o])i.box(l-.06,0,g-.06,l+.06,m(p)+1,g+.06);i.reset();let x=e.side==="r"?e.xb-.05:e.xa;n.box(s,x,m(1)*.5,h,x+.05,m(p)+1.1,c),n.box(s,e.xa,m(1)*.5,h-.02,e.xb,m(p)+1.1,h+.05)}function Lr(s,t,e,n,i,r,a){let o=Math.max(3,Math.round(Math.abs(a-r)/.18));for(let c=0;c<o;c++){let h=c/o,u=(c+1)/o,f=n+(i-n)*h,l=n+(i-n)*u,d=r+(a-r)*u;s.box(t,d-.2,Math.min(f,l),e,d,Math.max(f,l),{tile:2})}}function q0(s,t,e,n,i,r,a,o,c){let h=Math.hypot(r-n,a-i),u=Math.max(1,Math.round(h/1.2));for(let f=0;f<=u;f++){let l=f/u,d=n+(r-n)*l,m=i+(a-i)*l;s.box(d-.03,o,m-.03,d+.03,o+c,m+.03)}s.beam(n,o+c,i,r,o+c,a,.06,.06),s.beam(n,o+c*.5,i,r,o+c*.5,a,.04,.04),e.box(t,Math.min(n,r)-.05,o,Math.min(i,a)-.05,Math.max(n,r)+.05,o+c,Math.max(i,a)+.05)}function Mp(s,t,e,n,i,r,a){t.use(s).mat(T.METAL).hex("#c8ccce").beam(e,i,r,n,i,r,.03,.03);let o=["#ffffff","#e8e0d0","#7a9ac8","#d86a6a","#f0d070","#5a5a5a","#9ac89a","#f4b8c8"];for(let c=e+.2;c<n-.2;c+=a.range(.35,.7)){let h=a.range(.25,.5),u=a.range(.4,.8);s.mat(T.WHITE,0,qe).hex(a.pick(o)).box(c,i-u,r-.01,c+h,i-.02,r+.01)}}function cv(s,t,e){let n=Gt.forRect(s.fp,s.front),i=n.W,r=t.mb,a=s.fh,o=1.3,c=e.pick(["#7a5a40","#5a6a7a","#8a8f94","#6a4a3a","#4a5a4a"]);n.use(r).mat(T.METAL).hex(c),r.box(0,a-.18,-o,i,a,0,{tile:2}),n.box(t,0,a-.18,-o,i,a,0,1);for(let p=.1;p<=i;p+=Math.max(2.5,i/4))r.box(p-.06,0,-.12,p+.06,a,0);let h=i-1.1;r.mat(T.METAL).hex(c);for(let p=0;p<h;p+=.15)r.box(p,a,-.06,p+.03,a+1,-.02);r.box(0,a+.95,-.1,h,a+1.05,0),n.box(t,0,a,-.12,h,a+1.05,0,1),r.box(0,a,-o,.08,a+1.05,0),n.box(t,0,a,-o,.08,a+1.05,0,1);let u=i-1.1-4.6,f=i-1.1,l=.05,d=1.05,m=15;for(let p=0;p<m;p++){let x=u+(f-u)*p/m,g=u+(f-u)*(p+1)/m,_=a*(p+1)/m;r.box(x,_-.06,l,g,_,d,{tile:2})}n.ramp(t,u,l,f,d,0,a,"+x",1),r.beam(u,.05,d,f,a,d,.06,.25),r.beam(u,.95,d,f,a+.95,d,.05,.05),n.box(t,u,0,d-.05,f,a+1,d+.08,1),r.box(i-1.1,a-.18,0,i,a,d,{tile:2}),n.box(t,i-1.1,a-.18,0,i,a,d,1),r.box(i-.06,a,-o,i,a+1.05,d),n.box(t,i-.06,a,-o,i,a+1.05,d,1),r.box(i-1.1,a,d-.05,i,a+1.05,d),n.box(t,i-1.1,a,d-.05,i,a+1.05,d,1),r.mat(T.ROOF_METAL).hex("#ffffff").box(-.3,a*2,-o-.2,i+.3,a*2+.12,.4,{tile:3});for(let p=1.5;p<i-1;p+=3.5)n.use(r).mat(T.WHITE,2,0,.05+e.next()*.15).hex("#fff2d0").box(p-.12,a*2-.25,-.8,p+.12,a*2-.1,-.6),n.light(t,p,a*2-.4,-.7,Ct("#ffe8c0"),.8,5,.1,{pool:1.5,groundY:a+.02,halo:.3}),n.use(r).mat(T.WHITE,2,0,.05+e.next()*.15).hex("#fff2d0").box(p-.12,a-.45,-.8,p+.12,a-.3,-.6),n.light(t,p,a-.5,-.7,Ct("#ffe8c0"),.8,5,.1,{pool:1.5,halo:.3});r.reset(),n.use(r).mat(T.METAL).hex("#b8b8b0").box(.3,.8,-.3,1.5,1.4,-.05),r.reset();for(let p=0;p<e.int(1,3);p++)wi(r,n.wx(2+p*.7,.6),n.wz(2+p*.7,.6),n.yaw+En/2,e.pick(["#c0c4c8","#2a2a2a","#c83030","#e8e8e0"]));for(let p=0;p<3;p++)wc(r,n.wx(1+p*3,-n.D-.05),p%2?a:0,n.wz(1+p*3,-n.D-.05),n.yaw+En)}function hv(s,t,e){let n=s.shells[0],i=Gt.forRect(s.fp,s.front),r=t.mb,a=s.lot,o=Gt.forRect(a,s.front),c=s.wallRect,h=e.range(.9,1.5),u={a:e.range(.25,.55),w:1.6};r.reset().mat(T.BLOCKWALL).hex("#ffffff");let f=[],l=Gt.forRect(c,s.front),d=l.W*u.a,m=d+u.w,p=e.chance(.4);f.push([0,0,d,0],[m+(p?2.6:0),0,l.W,0],[0,0,0,-l.D],[l.W,0,l.W,-l.D],[0,-l.D,l.W,-l.D]);for(let[b,S,M,w]of f){if(Math.abs(M-b)+Math.abs(w-S)<.2)continue;let A=Math.min(b,M)-(b===M?.08:0),E=Math.max(b,M)+(b===M?.08:0),R=Math.min(S,w)-(S===w?.08:0),L=Math.max(S,w)+(S===w?.08:0);l.use(r).box(A,0,R,E,h,L,{tile:1.6}),l.box(t,A,0,R,E,h,L)}if(l.use(r).mat(T.CONCRETE).hex("#9a968e").box(d-.3,0,-.15,d,h+.2,.15),r.box(m,0,-.15,m+.3,h+.2,.15),r.mat(T.WHITE,1.6,0,.02+e.next()*.1).hex("#fff0d0").box(d-.25,h+.2,-.1,d-.05,h+.4,.1),r.reset(),l.light(t,d-.15,h+.3,.3,Ct("#ffe0b0"),.7,4,.05,{pool:1.4,halo:.25}),i.use(r).mat(T.PAINT).hex("#5a5048").box(i.W*.3,2.3,0,i.W*.3+1.6,2.4,.8),r.mat(T.WOOD).hex(e.pick(["#6a4a32","#3a3a3a","#8a6a4a","#5a3a2a"])).box(i.W*.3+.3,0,-.02,i.W*.3+1.3,2.1,.02),r.mat(T.WHITE,1.8,0,.05+e.next()*.2).hex("#fff0d0").box(i.W*.3+1.4,1.8,0,i.W*.3+1.55,2,.12),r.reset(),i.light(t,i.W*.3+1,2,.6,Ct("#ffd8a0"),.8,4.5,.1,{pool:1.6,halo:.3}),e.chance(.6)){let b=e.range(0,i.W*.3),S=Math.min(i.W,b+e.range(2.5,4.5));i.use(r).mat(T.METAL).hex("#b8bcc0").box(b,2.8,0,S,2.9,.9);for(let M=b;M<=S;M+=.12)r.box(M,2.9,.85,M+.02,3.8,.88);r.box(b,3.75,.82,S,3.82,.9),r.reset(),e.chance(.6)&&Mp(r,i,b+.2,S-.2,4.5,.55,e),r.reset()}let x=o.D-i.D;e.chance(.6)&&dn(t,l.wx(.9,-l.D+1),l.wz(.9,-l.D+1),e.pick(["pine","maple","zelkova","cherry"]),.6);for(let b=0;b<e.int(1,4);b++)Pr(r,l.wx(m+.4+b*.5,-.4),l.wz(m+.4+b*.5,-.4),e.range(.6,1),e);wc(r,i.wx(i.W+.02,-1.5),0,i.wz(i.W+.02,-1.5),i.yaw+En/2),e.chance(.35)&&wi(r,l.wx(d+.8,-.8),l.wz(d+.8,-.8),i.yaw+En/2,e.pick(["#c0c4c8","#2a2a2a","#c83030","#3a6ab0"]));let g=l.D-i.D,_=l.wx(m+1.3,-g/2),v=l.wz(m+1.3,-g/2),y=!s.shells.some(b=>b.annex&&_>b.x0-2.6&&_<b.x1+2.6&&v>b.z0-2.6&&v<b.z1+2.6);if(p&&y&&g>3.7&&m+2.6<l.W){let b=new Lt(s.seed^3239),S=g>4.9&&b.chance(.4)?"sedan":"kei";$i(t,l.wx(m+1.3,-g/2),l.wz(m+1.3,-g/2),i.yaw+En,S,b)}}function fv(s,t,e){let n=Gt.forRect(s.fp,s.front),i=t.mb,r=s.konbini,a=hi["konbini_"+r.name];n.use(t.sb).mat(0,1.6,ve,0).white(),t.sb.sign(n.W/2,3.6,.06,n.W,.9,0,a,!1),t.sb.reset(),n.use(i).mat(T.PAINT).hex("#f4f4f4").box(-.1,4.5,-.3,n.W+.1,4.8,.3),i.box(0,3.3,0,n.W,3.5,1.4),i.mat(T.WHITE,2.6,ve).hex("#ffffff").box(.3,3.28,.3,n.W-.3,3.3,1.2,{top:!1,bottom:!0}),i.reset(),n.light(t,n.W/2,3,1,Ct("#f4f8ff"),4,14,0,{always:!0,pool:Math.min(9,n.W*.6),halo:0,poolI:.9,sx:1.4,sz:.9,pz:0}),Ec(i,n.wx(n.W-1.6,.6),n.wz(n.W-1.6,.6),n.yaw);for(let u=0;u<e.int(2,6);u++)wi(i,n.wx(.8+u*.7,2.2),n.wz(.8+u*.7,2.2),n.yaw+En/2,e.pick(["#c0c4c8","#2a2a2a","#c83030","#3050a0","#e8e8e0"]));let o=Gt.forRect(s.lot,s.front),c=o.D-n.D-.3;if(c>5){o.use(i).mat(T.WHITE).hex("#e8e8e8");for(let f=1;f<o.W-1;f+=2.6)i.box(f,.02,-c+.5,f+.12,.03,-.5);i.reset();let u=new Lt(s.seed^3083);for(let f=1;f+2.6<o.W-1;f+=2.6)!u.chance(.35)||c<5.2||$i(t,o.wx(f+1.36,-c/2),o.wz(f+1.36,-c/2),o.yaw+En+u.range(-.03,.03),u.chance(.5)?"kei":H0(u,s.dt),u);u.chance(.5)&&Ka(t,n.wx(n.W-.6,1.4),n.wz(n.W-.6,1.4),n.yaw+En/2+u.range(-.2,.2),u)}let h=e.chance(.5)?.4:o.W-.4;o.use(i).mat(T.METAL).hex("#d8d8d8").cyl(h,0,-.4,.12,.12,6.5,6,1),i.mat(T.PAINT).hex(r.stripes[0]).box(h-.9,6,-.55,h+.9,7.6,-.25),i.reset(),o.use(t.sb).mat(0,1.8,ve,0).white(),t.sb.sign(h,6.1,-.24,1.7,1.4,0,{u0:a.u0,v0:a.v0+(a.v1-a.v0)*.45,u1:a.u0+(a.u1-a.u0)*.34,v1:a.v1},!1),t.sb.sign(h,6.1,-.56,1.7,1.4,En,{u0:a.u0,v0:a.v0+(a.v1-a.v0)*.45,u1:a.u0+(a.u1-a.u0)*.34,v1:a.v1},!1),t.sb.reset(),t.box(s.fp.x0,0,s.fp.z0,s.fp.x1,4.8,s.fp.z1)}function uv(s,t,e){let n=s.shells[0];if(!n)return;let i=Gt.forRect(s.fp,s.front),r=i.W,a=i.D,o=n.y1,c=t.mb,h=t.sb;i.use(c).mat(T.METAL).hex("#6a7076");for(let m=3.2;m<o-.5;m+=2.4)c.box(-.06,m,-.06,r+.06,m+.14,.06).box(-.06,m,-a-.06,r+.06,m+.14,-a+.06),c.box(-.06,m,-a,.06,m+.14,0).box(r-.06,m,-a,r+.06,m+.14,0);for(let m of[0,r])for(let p of[0,-a])c.box(m-.12,0,p-.12,m+.12,o,p+.12);c.mat(T.CONCRETE,0,1).hex("#9a968e").box(.2,0,0,r-.2,ap+.02,1.5);let u=r/2;c.mat(T.METAL,0,1).hex("#5a5e62").cyl(u,ap+.02,.75,.7,.7,.02,14,1),c.mat(T.PAINT).hex("#f0c020").cyl(u+1.2,3.25,.06,.1,.1,.18,8,1),c.mat(T.WHITE,2.2,ve,0).hex("#ffb020").blob(u+1.2,3.5,.06,.1,.1,.1,6,3,0,2),c.mat(T.PAINT).hex("#e8e8e0").box(.4,.95,1.4,r-.4,1,1.45),c.mat(T.PAINT).hex("#d82020");for(let m=.6;m<r-.5;m+=.8)c.box(m,.95,1.4,m+.4,1,1.452);let f=St.parking&&St.parking[0],l=St.coinparking&&St.coinparking[0],d=e.chance(.5)?.35:r-.35;if(i.use(c).mat(T.METAL).hex("#2a2e34").box(d-.06,4.4,.1,d+.06,10.6,1.05),f){h.reset().mat(0,1.6,ve,0).white();for(let m=0;m<3;m++){let p=4.6+m*2,[x,g]=[i.wx(d+.07,.58),i.wz(d+.07,.58)],[_,v]=[i.wx(d-.07,.58),i.wz(d-.07,.58)];h.sign(x,p,g,.9,.9,i.yaw+Math.PI/2,f,!1),h.sign(_,p,v,.9,.9,i.yaw-Math.PI/2,f,!1)}l&&h.sign(i.wx(u,.02),3.45,i.wz(u,.02),1.6,.8,i.yaw,l,!1),h.reset()}i.light(t,u,3,.8,Ct("#fff4e0"),1,5,.1,{pool:2.2,halo:0}),i.box(t,.4,0,1.38,r-.4,1,1.46),c.reset()}function dv(s,t,e){let n=s.fp,i=t.mb,r=Gt.forRect(n,s.front);if(r.W>7&&r.D>8&&s.dt!=="residential"&&new Lt(s.seed^1310).chance(.3))return Yd(t,n,r,e);i.reset().mat(T.ASPHALT_LIGHT,0,1).hex("#ffffff").flat(n.x0,n.z0,n.x1,n.z1,.04,8),i.mat(T.WHITE).hex("#e8e8e8");let a=Math.max(1,Math.floor((r.W-1)/2.6));for(let c=0;c<=a;c++){let h=.5+c*2.6;r.use(i).box(h-.06,.045,-r.D+.5,h+.06,.05,-r.D+5.5)}for(let c=0;c<a;c++){if(e.chance(.4))continue;let h=.5+c*2.6+1.3;pv(t,r,h,-r.D+3,e),r.use(i).mat(T.METAL).hex("#606468").box(h-.4,.04,-r.D+2.6,h+.4,.12,-r.D+3.2)}i.reset();let o=St.coinparking[0];r.use(i).mat(T.METAL).hex("#cfd2d4").cyl(.4,0,-.3,.06,.06,3.2,6,1),i.reset(),r.use(t.sb).mat(0,2.2,ve,0).white().sign(.4,2.6,-.24,1.6,.8,0,o,!0,!1),t.sb.reset(),r.use(i).mat(T.PAINT).hex("#e8c020").box(r.W-1.2,0,-.6,r.W-.6,1.5,-.2),i.mat(T.WHITE,1.6,ve).hex("#e0f0ff").box(r.W-1.15,1,-.21,r.W-.65,1.35,-.19),i.reset(),r.light(t,r.W/2,4,-r.D/2,Ct("#e8f0ff"),1.4,12,.1,{pool:Math.min(r.W,r.D)*.45,halo:0})}function pv(s,t,e,n,i,r){let a=t.yaw+(i.chance(.6)?En:0)+i.range(-.04,.04);$i(s,t.wx(e+i.range(-.1,.1),n),t.wz(e,n),a,r||H0(i,s.curB?s.curB.dt:""),i)}function mv(s,t,e){let n=s.fp,i=t.mb,r=Gt.forRect(n,s.front);i.reset().mat(T.GRAVEL,0,1).hex("#ffffff").flat(n.x0,n.z0,n.x1,n.z1,.04,3),r.use(i).mat(T.STONE_PATH).hex("#ffffff").box(r.W/2-.7,0,-r.D+2,r.W/2+.7,.08,0),Ja(t,r.wx(r.W/2,-1),r.wz(r.W/2,-1),r.yaw,Math.min(3.2,r.W*.5),3.4);let a=Math.min(3.6,r.W-1.5),o=Math.min(3.2,r.D-4);if(o>1.5){r.use(i).mat(T.WOOD).hex("#8a5a3a").box(r.W/2-a/2,.6,-r.D+.8,r.W/2+a/2,2.4,-r.D+.8+o),i.mat(T.STONE_PATH).hex("#c8c0b0").box(r.W/2-a/2-.2,0,-r.D+.6,r.W/2+a/2+.2,.6,-r.D+1+o),i.mat(T.ROOF_TILE_GREEN).hex("#ffffff").gableRoof(r.W/2-a/2,-r.D+.8,r.W/2+a/2,-r.D+.8+o,2.4,1.3,!0,.5,2),i.reset(),r.box(t,r.W/2-a/2-.2,0,-r.D+.6,r.W/2+a/2+.2,3.5,-r.D+1+o);for(let c of[-1,1])Hs(t,r.wx(r.W/2+c*(a/2+.6),-r.D+o+1.6),r.wz(r.W/2+c*(a/2+.6),-r.D+o+1.6),.7)}dn(t,r.wx(.8,-r.D+1),r.wz(.8,-r.D+1),"pine",.8),r.W>6&&dn(t,r.wx(r.W-.8,-r.D+1.2),r.wz(r.W-.8,-r.D+1.2),"cherry",.8)}function Ja(s,t,e,n,i=4,r=4.2,a="#d8401e"){let o=s.mb;o.at(t,0,e,n).mat(T.PAINT).hex(a);let c=i*.06+.12;o.cyl(-i/2,0,0,c,c*.9,r,8,0),o.cyl(i/2,0,0,c,c*.9,r,8,0),o.box(-i/2-.3,r*.78,-c*.6,i/2+.3,r*.78+.25,c*.6),o.hex("#1a1a1a").box(-i/2-.7,r,-c,i/2+.7,r+.32,c),o.quad(-i/2-.9,r+.32,-c,i/2+.9,r+.32,-c,i/2+.9,r+.32,c,-i/2-.9,r+.32,c),o.hex("#111").cyl(-i/2,0,0,c*1.1,c*1.1,.4,8,1),o.cyl(i/2,0,0,c*1.1,c*1.1,.4,8,1),o.reset();let h=Math.cos(n),u=Math.sin(n);for(let f of[-i/2,i/2]){let l=t+f*h,d=e-f*u;s.box(l-c,0,d-c,l+c,r,d+c)}}function Hs(s,t,e,n=1,i=.2){let r=s.mb;r.at(t,0,e,0).mat(T.CONCRETE).hex("#9a968c"),r.box(-.35*n,0,-.35*n,.35*n,.25*n,.35*n),r.cyl(0,.25*n,0,.14*n,.12*n,.9*n,6,0),r.box(-.32*n,1.15*n,-.32*n,.32*n,1.25*n,.32*n),r.mat(T.SHOJI,2,0,i).hex("#fff0d0").box(-.22*n,1.25*n,-.22*n,.22*n,1.6*n,.22*n),r.mat(T.CONCRETE).hex("#8a867c"),r.hipRoof(-.32*n,-.32*n,.32*n,.32*n,1.6*n,.35*n,.12*n,1),r.reset(),s.light(t,1.4*n,e,Ct("#ffc880"),.7*n,4,i,{pool:1.4*n,halo:.35}),s.box(t-.36*n,0,e-.36*n,t+.36*n,1.9*n,e+.36*n)}var An=[-1190,-890,-600,-320,-40,250,560,830,975],Ln=[-1190,-905,-620,-340,-60,220,500,790,1e3,1190],$a=[14,24,24,24,24,24,24,24,16],zr=[14,24,24,24,24,24,24,24,24,14],gv={arterial:24,street:9,lane:5.5,alley:3.6},ce={xw:-627,xe:587,zn:-932,zs:527,R:95,y:9,half:7},ne={half:9,water:-2.3,bed:-3.6,promenade:6},bp={x:-600,z:220};function wp(s=1337){let t=new Lt(s),e={seed:s,roads:[],blocks:[],lots:[],buildings:[],specials:[],bridges:[],nodes:[],edges:[],stations:[],plazas:[],rail:null,river:null},n=pc.map(d=>({...d,P:Hn[d.type]}));e.districts=n;let i=(d,m)=>{let p=null,x=1/0,g=d+(Fa(d*.004,m*.004,11)-.5)*160,_=m+(Fa(d*.004,m*.004,23)-.5)*160;for(let v of n){let y=(g-v.x)**2+(_-v.z)**2;y<x&&(x=y,p=v)}return p};e.districtAt=i;let r=[{kind:"yoyogi",x0:An[0],x1:An[1],z0:Ln[3],z1:Ln[5]},{kind:"shiba",x0:An[5],x1:An[6],z0:Ln[6],z1:Ln[7]},{kind:"asakusa",x0:An[6],x1:An[7],z0:Ln[0],z1:Ln[1]}],a=0,o=(d,m,p,x,g,_,v={})=>{let y={id:a++,axis:d,c:m,a0:p,a1:x,w:g,kind:_,...v};return d==="x"?(y.x0=p,y.x1=x,y.z0=m-g/2,y.z1=m+g/2):(y.z0=p,y.z1=x,y.x0=m-g/2,y.x1=m+g/2),e.roads.push(y),y};Ln.forEach((d,m)=>{let p=zr[m];d===Ln[4]?o("x",d,An[1],An[An.length-1],p,"arterial",{art:!0}):o("x",d,An[0],An[An.length-1],p,"arterial",{art:!0})}),An.forEach((d,m)=>{o("z",d,Ln[0],Ln[Ln.length-1],$a[m],"arterial",{art:!0})});let c=(d,m)=>e.roads.find(p=>p.axis===d&&Math.abs(p.c-m)<.1),h=[[-1215,650],[-1050,640],[-900,680],[-760,700],[-620,690],[-480,722],[-360,702],[-250,738],[-170,760],[-118,820],[-60,858],[80,878],[240,902],[420,890],[600,922],[760,952],[900,942],[1030,960]],u=[];for(let d=0;d<h.length-1;d++){let m=h[Math.max(0,d-1)],p=h[d],x=h[d+1],g=h[Math.min(h.length-1,d+2)],_=Math.hypot(x[0]-p[0],x[1]-p[1]),v=Math.max(2,Math.ceil(_/6));for(let y=0;y<v;y++){let b=y/v,S=b*b,M=S*b,w=(A,E,R,L)=>.5*(2*E+(-A+R)*b+(2*A-5*E+4*R-L)*S+(-A+3*E-3*R+L)*M);u.push([w(m[0],p[0],x[0],g[0]),w(m[1],p[1],x[1],g[1])])}}u.push(h[h.length-1]),e.river={pts:u,...ne},bv(e),e.rail=Sv();for(let d of Oa){let m=Tv(e.rail,d),p=wv(e.rail,m);e.stations.push({...d,s:m,x:p.x,z:p.z,dirx:p.dx,dirz:p.dz,len:150})}let f=[];for(let d=0;d<An.length-1;d++)for(let m=0;m<Ln.length-1;m++){let p=An[d]+$a[d]/2,x=An[d+1]-$a[d+1]/2,g=Ln[m]+zr[m]/2,_=Ln[m+1]-zr[m+1]/2;f.push({x0:p,x1:x,z0:g,z1:_,i:d,j:m})}let l=d=>({kind:"arterial",w:d});for(let d of f){let m=(d.x0+d.x1)/2,p=(d.z0+d.z1)/2,x=r.find(_=>m>_.x0&&m<_.x1&&p>_.z0&&p<_.z1),g={n:l(zr[d.j]),s:l(zr[d.j+1]),w:l($a[d.i]),e:l($a[d.i+1])};if(x&&x.kind==="yoyogi"){if(d.j===3){let _=zc(e,{x0:d.x0,x1:d.x1,z0:d.z0,z1:Ln[5]-zr[5]/2},i(m,p+140),g,t);_.type="park",_.special="yoyogi",_.sw={n:4,s:4,e:4,w:4},e.specials.push({kind:"yoyogi",block:_})}continue}if(x){let _=zc(e,d,i(m,p),g,t);_.type=x.kind==="asakusa"?"temple":"park",_.special=x.kind,_.sw={n:4,s:4,e:4,w:4},e.specials.push({kind:x.kind,block:_});continue}ja(e,d,g,0,t,i,o)}for(let d of e.blocks)d.type==="urban"&&_v(e,d,t);vv(e);for(let d of e.lots)d.sx=d.x0,d.sz=d.z0;Mv(e,new Lt(s^39509));for(let d of e.lots){let m=pp(d,e,new Lt(xv(d.sx,d.sz,s)));m&&(d.b=m,m.lot=d,e.buildings.push(m))}return Ev(e),Av(e),Rv(e),e}function xv(s,t,e){return Math.floor(je(Math.round(s*10),Math.round(t*10),e)*2147483647)}function zc(s,t,e,n,i){let r=e.type==="park"?Hn.residential:e.P,a=c=>c.kind==="arterial"?Math.max(4,r.sidewalk+1):c.kind==="street"?r.sidewalk:0,o={id:s.blocks.length,x0:t.x0,x1:t.x1,z0:t.z0,z1:t.z1,d:e,dtype:e.type==="park"?"residential":e.type,edges:n,sw:{n:a(n.n),s:a(n.s),e:a(n.e),w:a(n.w)},type:"urban",lots:[],seed:Math.floor(i.next()*1e9)};return s.blocks.push(o),o}function ja(s,t,e,n,i,r,a){let o=(t.x0+t.x1)/2,c=(t.z0+t.z1)/2,h=r(o,c),u=h.type==="park"?"residential":h.type,f=Hn[u],l=t.x1-t.x0,d=t.z1-t.z0,m=f.block[1],p=f.block[0];if(l<=m&&d<=m||n>9||l<p*2+6&&d<p*2+6){let M=zc(s,t,h,e,i);(u==="residential"||u==="mixed")&&l*d<4200&&i.chance(.07)&&(M.type="pocketpark");return}let x=l/m>d/m||l>d*1.1?!0:d>l*1.1?!1:i.chance(.5),g=x?l:d,_;g>220&&n<2?_="street":u==="entertainment"||u==="oldtown"?_=i.chance(.3)?"alley":"lane":u==="residential"?_=i.chance(.15)?"alley":"lane":u==="neon"?_=i.chance(.55)?"street":i.chance(.5)?"lane":"alley":_=f.street,_==="alley"&&g<p*2&&(_="lane");let v=gv[_],y=Math.max(p,g*.32),b=Math.min(g-p-v,g*.68-v);if(b<=y){zc(s,t,h,e,i);return}let S=i.range(y,b);if(x){let M=t.x0+S,w=M+v,A=(M+w)/2;a("z",A,t.z0-e.n.w/2,t.z1+e.s.w/2,v,_);let E={kind:_,w:v};ja(s,{x0:t.x0,x1:M,z0:t.z0,z1:t.z1},{...e,e:E},n+1,i,r,a),ja(s,{x0:w,x1:t.x1,z0:t.z0,z1:t.z1},{...e,w:E},n+1,i,r,a)}else{let M=t.z0+S,w=M+v,A=(M+w)/2;a("x",A,t.x0-e.w.w/2,t.x1+e.e.w/2,v,_);let E={kind:_,w:v};ja(s,{x0:t.x0,x1:t.x1,z0:t.z0,z1:M},{...e,s:E},n+1,i,r,a),ja(s,{x0:t.x0,x1:t.x1,z0:w,z1:t.z1},{...e,n:E},n+1,i,r,a)}}function _v(s,t,e){let n=Hn[t.dtype],i={x0:t.x0+t.sw.w,x1:t.x1-t.sw.e,z0:t.z0+t.sw.n,z1:t.z1-t.sw.s};if(t.inner=i,t.type==="pocketpark")return;let r=n.lot[1],a=n.lot[0],o=t.dtype==="towers"||t.dtype==="harbor"?70:t.dtype==="office"||t.dtype==="upscale"?32:22,c=[i],h=[],u=0;for(;c.length&&u++<4e3;){let l=c.pop(),d=l.x1-l.x0,m=l.z1-l.z0,p=Math.min(d,m),x=Math.max(d,m);if(p<=o&&x<=r*1.3||d<=r&&m<=r||p<a*1.6){h.push(l);continue}let g;d>r*1.3&&m<=o*2.2?g=!0:m>r*1.3&&d<=o*2.2?g=!1:g=d>m;let _=g?d:m,v;(g?m:d)>o*2.2&&e.chance(0)&&(v=_/2),_>o*2.4&&!(g?d<=r*1.3:m<=r*1.3)&&Math.min(d,m)>o*2?v=e.chance(.5)?e.range(o*.7,o):_-e.range(o*.7,o):v=_*e.range(.38,.62),v=Xt(v,a*.8,_-a*.8),g?c.push({x0:l.x0,x1:l.x0+v,z0:l.z0,z1:l.z1},{x0:l.x0+v,x1:l.x1,z0:l.z0,z1:l.z1}):c.push({x0:l.x0,x1:l.x1,z0:l.z0,z1:l.z0+v},{x0:l.x0,x1:l.x1,z0:l.z0+v,z1:l.z1})}let f={arterial:4,street:3,lane:2,alley:1};for(let l of h){let d={n:Math.abs(l.z0-i.z0)<.01,s:Math.abs(l.z1-i.z1)<.01,w:Math.abs(l.x0-i.x0)<.01,e:Math.abs(l.x1-i.x1)<.01},m=null,p=-1;for(let v of["n","s","e","w"]){if(!d[v])continue;let y=f[t.edges[v].kind]+e.next()*.5;y>p&&(p=y,m=v)}let x=!m;if(!m){let v=l.z0-i.z0,y=i.z1-l.z1,b=l.x0-i.x0,S=i.x1-l.x1,M=Math.min(v,y,b,S);m=M===v?"n":M===y?"s":M===b?"w":"e"}let g=(d.n||d.s)&&(d.e||d.w),_={...l,block:t,front:m,touch:d,corner:g,interior:x,d:t.d,dtype:t.dtype,id:s.lots.length};s.lots.push(_),t.lots.push(_)}}function vv(s){let t=s.rail,e=[];for(let n of s.lots){let i=!0,r=ce.half+1.5,a=[{axis:"x",c:ce.xw,a0:ce.zn+ce.R,a1:ce.zs-ce.R},{axis:"x",c:ce.xe,a0:ce.zn+ce.R,a1:ce.zs-ce.R},{axis:"z",c:ce.zn,a0:ce.xw+ce.R,a1:ce.xe-ce.R},{axis:"z",c:ce.zs,a0:ce.xw+ce.R,a1:ce.xe-ce.R}];for(let o of a){let c=s.stations.some(h=>o.axis==="x"?Math.abs(h.x-o.c)<2&&n.z1>h.z-95&&n.z0<h.z+95:Math.abs(h.z-o.c)<2&&n.x1>h.x-95&&n.x0<h.x+95)?13:r;o.axis==="x"?n.x1>o.c-c&&n.x0<o.c+c&&n.z1>o.a0&&n.z0<o.a1&&((n.x0+n.x1)/2<o.c?n.x1=o.c-c:n.x0=o.c+c):n.z1>o.c-c&&n.z0<o.c+c&&n.x1>o.a0&&n.x0<o.a1&&((n.z0+n.z1)/2<o.c?n.z1=o.c-c:n.z0=o.c+c)}if((n.x1-n.x0<5||n.z1-n.z0<5)&&(i=!1),i){let o=Sp(n);for(let[c,h]of o)if(Dc(t,c,h)<r){i=!1;break}}if(i){let o=ne.half+ne.promenade;for(let[c,h]of Sp(n))if(Ke(s,c,h)<o){i=!1;break}}if(i)for(let o of s.stations){let c=o.side==="w"?o.x+30:o.side==="e"?o.x-30:o.x,h=o.side==="n"?o.z+30:o.side==="s"?o.z-30:o.z,u=(n.x0+n.x1)/2,f=(n.z0+n.z1)/2;if(Math.abs(u-c)<34&&Math.abs(f-h)<40){i=!1;break}}i?e.push(n):n.block.lots=n.block.lots.filter(o=>o!==n)}s.lots=e,e.forEach((n,i)=>n.id=i)}var yv={neon:.35,entertainment:.5,oldtown:.4,mixed:.22,residential:.08};function Mv(s,t){for(let e of s.blocks){let n=yv[e.dtype];if(!n||e.type!=="urban"||e.lots.length<3)continue;let i=0,r=e.lots.slice().sort((a,o)=>a.x0-o.x0||a.z0-o.z0);for(let a of r)if(!(i>=2||!t.chance(n*.5)))for(let o of e.lots){if(a===o||a.front!==o.front||a.interior||o.interior)continue;let c=a.front==="n"||a.front==="s";if(!(c?Math.abs(a.x1-o.x0)<.01&&Math.min(a.z1,o.z1)-Math.max(a.z0,o.z0)>6:Math.abs(a.z1-o.z0)<.01&&Math.min(a.x1,o.x1)-Math.max(a.x0,o.x0)>6))continue;let u=c?a.x1-a.x0:a.z1-a.z0,f=c?o.x1-o.x0:o.z1-o.z0,l=t.range(1,1.4);if(u<7+l||f<7+l||a.passage||o.passage)continue;let d=c?{x0:a.x1-l,x1:o.x0+l,z0:Math.max(a.z0,o.z0),z1:Math.min(a.z1,o.z1)}:{z0:a.z1-l,z1:o.z0+l,x0:Math.max(a.x0,o.x0),x1:Math.min(a.x1,o.x1)};c?(a.x1-=l,o.x0+=l):(a.z1-=l,o.z0+=l),a.passage=o.passage=!0,a.pside=c?"e":"s",o.pside=c?"w":"n",a.touch={...a.touch},o.touch={...o.touch},d.front=a.front,d.alongX=c,d.seed=Math.floor(t.next()*1e9),(e.passages=e.passages||[]).push(d),i++;break}}}function Sp(s){let t=[],e=Math.max(2,Math.ceil((s.x1-s.x0)/4)),n=Math.max(2,Math.ceil((s.z1-s.z0)/4));for(let i=0;i<=e;i++)for(let r=0;r<=n;r++)i!==0&&i!==e&&r!==0&&r!==n||t.push([s.x0+(s.x1-s.x0)*i/e,s.z0+(s.z1-s.z0)*r/n]);return t.push([(s.x0+s.x1)/2,(s.z0+s.z1)/2]),t}function bv(s){let t=s.river.pts,e=-1210,n=560,i=2250,r=480,a=2048,o=448,c=[];for(let m=0;m<t.length-1;m++)c.push([t[m][0],t[m][1],t[m+1][0],t[m+1][1]]);let h=20,u=Math.ceil(i/h)+1,f=Array.from({length:u},()=>[]);for(let m of c){let p=Math.floor((Math.min(m[0],m[2])-40-e)/h),x=Math.floor((Math.max(m[0],m[2])+40-e)/h);for(let g=Math.max(0,p);g<=Math.min(u-1,x);g++)f[g].push(m)}let l=new Float32Array(a*o),d=new Uint8Array(a*o);for(let m=0;m<o;m++){let p=n+(m+.5)/o*r;for(let x=0;x<a;x++){let g=e+(x+.5)/a*i,_=f[Math.floor((g-e)/h)],v=1e9;for(let b of _){let S=Nc(g,p,b[0],b[1],b[2],b[3]);S<v&&(v=S)}let y=Math.min(v,60)-ne.half;l[m*a+x]=y,d[m*a+x]=Xt(Math.round(128+y*8),0,255)}}s.river.field={x0:e,z0:n,w:i,h:r,TW:a,TH:o,data:l,tex:d},s.river.segs=c,s.river.buckets={BW:h,list:f,x0:e}}function Nc(s,t,e,n,i,r){let a=i-e,o=r-n,c=a*a+o*o||1e-9,h=((s-e)*a+(t-n)*o)/c;return h=h<0?0:h>1?1:h,Math.hypot(s-e-a*h,t-n-o*h)}function ui(s,t,e){let n=s.river.field,i=(t-n.x0)/n.w*n.TW-.5,r=(e-n.z0)/n.h*n.TH-.5;if(i<0||r<0||i>=n.TW-1||r>=n.TH-1)return 50;let a=Math.floor(i),o=Math.floor(r),c=i-a,h=r-o,u=n.data,f=o*n.TW+a;return(u[f]*(1-c)+u[f+1]*c)*(1-h)+(u[f+n.TW]*(1-c)+u[f+n.TW+1]*c)*h}function Ke(s,t,e){let n=s.river.buckets,i=Math.floor((t-n.x0)/n.BW);if(i<0||i>=n.list.length)return 999;let r=999;for(let a of n.list[i]){let o=Nc(t,e,a[0],a[1],a[2],a[3]);o<r&&(r=o)}return r}function Sv(){let{xw:s,xe:t,zn:e,zs:n,R:i}=ce,r=[],a=(x,g)=>r.push([x,g]),o=(x,g,_,v)=>{for(let b=0;b<=24;b++){let S=_+(v-_)*b/24;a(x+Math.cos(S)*i,g+Math.sin(S)*i)}};a(s+i,e),a(t-i,e),o(t-i,e+i,-Math.PI/2,0),a(t,n-i),o(t-i,n-i,0,Math.PI/2),a(s+i,n),o(s+i,n-i,Math.PI/2,Math.PI),a(s,e+i),o(s+i,e+i,Math.PI,Math.PI*1.5);let c=[],h=[0],u=0;for(let x=1;x<r.length;x++)u+=Math.hypot(r[x][0]-r[x-1][0],r[x][1]-r[x-1][1]);let l=Math.round(u/2),d=0,m=0,p=x=>Math.hypot(r[x+1][0]-r[x][0],r[x+1][1]-r[x][1]);for(let x=0;x<l;x++){let g=x/l*u;for(;d<r.length-2&&g>m+p(d);)m+=p(d),d++;let _=p(d)||1,v=(g-m)/_;c.push([r[d][0]+(r[d+1][0]-r[d][0])*v,r[d][1]+(r[d+1][1]-r[d][1])*v]),x>0&&h.push(g)}return{pts:c,total:u,step:u/l,...ce}}function wv(s,t){let e=s.pts.length;t=(t%s.total+s.total)%s.total;let n=t/s.step,i=Math.floor(n)%e,r=(i+1)%e,a=n-Math.floor(n),o=s.pts[i],c=s.pts[r],h=c[0]-o[0],u=c[1]-o[1],f=Math.hypot(h,u)||1;return{x:o[0]+h*a,z:o[1]+u*a,dx:h/f,dz:u/f}}function Tv(s,t){let{xw:e,xe:n,zn:i,zs:r}=ce,a=t.side==="w"?[e,t.at]:t.side==="e"?[n,t.at]:t.side==="n"?[t.at,i]:[t.at,r],o=0,c=1/0;return s.pts.forEach((h,u)=>{let f=(h[0]-a[0])**2+(h[1]-a[1])**2;f<c&&(c=f,o=u)}),o*s.step}function Dc(s,t,e){let{xw:n,xe:i,zn:r,zs:a,R:o}=ce;if(t>n+40&&t<i-40&&e>r+40&&e<a-40||t<n-40||t>i+40||e<r-40||e>a+40)return 99;let c=Math.min(Math.max(t,n+o),i-o),h=Math.min(Math.max(e,r+o),a-o),u=t<n+o||t>i-o,f=e<r+o||e>a-o;return u&&f?Math.abs(Math.hypot(t-c,e-h)-o):Math.min(Math.abs(t-n),Math.abs(t-i),Math.abs(e-r),Math.abs(e-a))}function Ev(s){for(let t of s.roads){let e=t.a1-t.a0,n=!1,i=0;for(let r=0;r<=e;r+=1){let a=t.a0+r,o=t.axis==="x"?a:t.c,c=t.axis==="x"?t.c:a,u=Math.min(ui(s,o,c),ui(s,t.axis==="x"?o:o-t.w/2,t.axis==="x"?c-t.w/2:c),ui(s,t.axis==="x"?o:o+t.w/2,t.axis==="x"?c+t.w/2:c))<1.5;if(u&&!n&&(n=!0,i=a),(!u||r>=e)&&n){n=!1;let f=i-2.5,l=a+2.5,d=t.axis==="x"?{x0:f,x1:l,z0:t.z0-.6,z1:t.z1+.6}:{x0:t.x0-.6,x1:t.x1+.6,z0:f,z1:l};s.bridges.push({...d,road:t,axis:t.axis,a0:f,a1:l})}}}}function Av(s){let t=s.nodes,e=(o,c)=>Math.round(o*2)+","+Math.round(c*2),n=new Map,i=(o,c)=>{let h=e(o,c),u=n.get(h);return u||(u={id:t.length,x:o,z:c,edges:[],roads:[],wx:0,wz:0,signal:!1},t.push(u),n.set(h,u)),u},r=s.roads.filter(o=>o.axis==="x"),a=s.roads.filter(o=>o.axis==="z");for(let o of s.roads)o.stops=[];for(let o of r)for(let c of a)if(c.c>=o.a0-.5&&c.c<=o.a1+.5&&o.c>=c.a0-.5&&o.c<=c.a1+.5){let h=i(c.c,o.c);h.wx=Math.max(h.wx,c.w),h.wz=Math.max(h.wz,o.w),h.roads.includes(o)||h.roads.push(o),h.roads.includes(c)||h.roads.push(c),o.stops.push({t:c.c,n:h}),c.stops.push({t:o.c,n:h})}for(let o of s.roads){let c=o.axis==="x"?i(o.a0,o.c):i(o.c,o.a0),h=o.axis==="x"?i(o.a1,o.c):i(o.c,o.a1);o.stops.find(u=>u.n===c)||o.stops.push({t:o.a0,n:c}),o.stops.find(u=>u.n===h)||o.stops.push({t:o.a1,n:h});for(let u of[c,h])u.roads.includes(o)||u.roads.push(o),o.axis==="x"?u.wz=Math.max(u.wz,o.w):u.wx=Math.max(u.wx,o.w);o.stops.sort((u,f)=>u.t-f.t),o.stops=o.stops.filter((u,f,l)=>f===0||u.n!==l[f-1].n);for(let u=0;u<o.stops.length-1;u++){let f=o.stops[u].n,l=o.stops[u+1].n;if(f===l)continue;let d={id:s.edges.length,a:f,b:l,road:o,len:Math.abs(o.stops[u+1].t-o.stops[u].t)};s.edges.push(d),f.edges.push(d),l.edges.push(d)}}for(let o of t){let c=o.roads.filter(f=>f.kind==="arterial"||f.kind==="street"),h=c.some(f=>f.axis==="x"),u=c.some(f=>f.axis==="z");o.signal=h&&u&&o.edges.length>=3,o.major=o.roads.some(f=>f.kind==="arterial"),o.phase=je(Math.round(o.x),Math.round(o.z),5)*60,o.scramble=Math.abs(o.x-bp.x)<1&&Math.abs(o.z-bp.z)<1}}function Rv(s){let t=le.chunk,e=Math.ceil((le.x1-le.x0+80)/t),n=Math.ceil((le.z1-le.z0)/t);s.chunkGrid={C:t,nx:e,nz:n,x0:le.x0,z0:le.z0};let i=[];for(let o=0;o<n;o++)for(let c=0;c<e;c++)i.push({i:c,j:o,id:o*e+c,x0:le.x0+c*t,z0:le.z0+o*t,x1:le.x0+(c+1)*t,z1:le.z0+(o+1)*t,blocks:[],lots:[],roads:[],nodes:[],edges:[],bridges:[]});s.chunks=i;let r=(o,c)=>{let h=Xt(Math.floor((o.x0-le.x0)/t),0,e-1),u=Xt(Math.floor((o.x1-le.x0)/t),0,e-1),f=Xt(Math.floor((o.z0-le.z0)/t),0,n-1),l=Xt(Math.floor((o.z1-le.z0)/t),0,n-1);for(let d=f;d<=l;d++)for(let m=h;m<=u;m++)c(i[d*e+m])},a=(o,c)=>{let h=Xt(Math.floor((o-le.x0)/t),0,e-1),u=Xt(Math.floor((c-le.z0)/t),0,n-1);return i[u*e+h]};s.chunkAt=a;for(let o of s.blocks)a((o.x0+o.x1)/2,(o.z0+o.z1)/2).blocks.push(o);for(let o of s.lots)a((o.x0+o.x1)/2,(o.z0+o.z1)/2).lots.push(o);for(let o of s.roads)r(o,c=>c.roads.push(o));for(let o of s.nodes)a(o.x,o.z).nodes.push(o);for(let o of s.edges)a((o.a.x+o.b.x)/2,(o.a.z+o.b.z)/2).edges.push(o);for(let o of s.bridges)a((o.x0+o.x1)/2,(o.z0+o.z1)/2).bridges.push(o)}var ys=8,Fc=-1320,Oc=-1320,Nr=300,K0=330,Uc=class s{constructor(t){this.city=t,this.cells=new Array(Nr*K0),this.chunks=new Map,this.stamp=1,this.tmp=[]}_cellRange(t){let e=Math.max(0,Math.floor((t.x0-Fc)/ys)),n=Math.min(Nr-1,Math.floor((t.x1-Fc)/ys)),i=Math.max(0,Math.floor((t.z0-Oc)/ys)),r=Math.min(K0-1,Math.floor((t.z1-Oc)/ys));return[e,n,i,r]}_insert(t){t._s=0;let[e,n,i,r]=this._cellRange(t);for(let a=i;a<=r;a++)for(let o=e;o<=n;o++){let c=a*Nr+o;(this.cells[c]||(this.cells[c]=[])).push(t)}}_remove(t){let[e,n,i,r]=this._cellRange(t);for(let a=i;a<=r;a++)for(let o=e;o<=n;o++){let c=this.cells[a*Nr+o];if(!c)continue;let h=c.indexOf(t);h>=0&&(c[h]=c[c.length-1],c.pop())}}addStatic(t){this._insert(t)}addChunk(t,e){for(let n of e)this._insert(n);return this.chunks.set(t,e),t}removeChunk(t){let e=this.chunks.get(t);if(e){for(let n of e)this._remove(n);this.chunks.delete(t)}}query(t,e,n,i){let r=this.tmp;r.length=0;let a=++this.stamp,o=Math.max(0,Math.floor((t-Fc)/ys)),c=Math.min(Nr-1,Math.floor((n-Fc)/ys)),h=Math.max(0,Math.floor((e-Oc)/ys)),u=Math.min(K0-1,Math.floor((i-Oc)/ys));for(let f=h;f<=u;f++)for(let l=o;l<=c;l++){let d=this.cells[f*Nr+l];if(d)for(let m=0;m<d.length;m++){let p=d[m];p._s!==a&&(p._s=a,!(p.x1<t||p.x0>n||p.z1<e||p.z0>i)&&r.push(p))}}return r}onBridge(t,e){for(let n of this.city.bridges)if(t>n.x0&&t<n.x1&&e>n.z0&&e<n.z1)return!0;return!1}baseHeight(t,e){return t>le.coastX?-6:e>560&&e<1040&&ui(this.city,t,e)<0&&!this.onBridge(t,e)?ne.bed:0}inRiver(t,e){return e>560&&e<1040&&ui(this.city,t,e)<0&&!this.onBridge(t,e)}static top(t,e,n){if(t.t===1){let i;switch(t.d){case 0:i=(e-t.x0)/(t.x1-t.x0);break;case 1:i=(t.x1-e)/(t.x1-t.x0);break;case 2:i=(n-t.z0)/(t.z1-t.z0);break;default:i=(t.z1-n)/(t.z1-t.z0)}return i=i<0?0:i>1?1:i,t.y0+(t.y1-t.y0)*i}return t.y1}groundAt(t,e,n,i=.18){let r=this.baseHeight(t,e),a=this.query(t-i,e-i,t+i,e+i),o=r===ne.bed;for(let c of a){if(c.t===2){if(c.y1>n||Cv(t,e,c.ax,c.az,c.bx,c.bz)>(c.r+i)*(c.r+i))continue;c.y1>r&&(r=c.y1);continue}if(t<c.x0-i||t>c.x1+i||e<c.z0-i||e>c.z1+i||o&&c.m===9)continue;let h;c.t===1?h=s.top(c,Dr(t,c.x0,c.x1),Dr(e,c.z0,c.z1)):h=c.y1,h<=n&&h>r&&(r=h)}return r}pushOut(t,e,n,i,r){let a=!1,o=this.inRiver(t.x,t.z);for(let h=0;h<3;h++){let u=this.query(t.x-i-.1,t.z-i-.1,t.x+i+.1,t.z+i+.1),f=!1;for(let l of u){if(l.t===2){if(l.y1<=e+r||l.y0>=e+n)continue;let v=Tp(t.x,t.z,l.ax,l.az,l.bx,l.bz),y=t.x-v[0],b=t.z-v[1],S=Math.hypot(y,b),M=i+l.r;S<M&&S>1e-6&&(t.x=v[0]+y/S*M,t.z=v[1]+b/S*M,f=!0);continue}if(o&&l.m===9)continue;let d=l.y1;if(l.t===1&&(d=s.top(l,Dr(t.x,l.x0,l.x1),Dr(t.z,l.z0,l.z1))),d<=e+r||l.y0>=e+n)continue;let m=Dr(t.x,l.x0,l.x1),p=Dr(t.z,l.z0,l.z1),x=t.x-m,g=t.z-p,_=x*x+g*g;if(!(_>=i*i)){if(_>1e-10){let v=Math.sqrt(_);t.x=m+x/v*i,t.z=p+g/v*i}else{let v=t.x-l.x0,y=l.x1-t.x,b=t.z-l.z0,S=l.z1-t.z,M=Math.min(v,y,b,S);M===v?t.x=l.x0-i:M===y?t.x=l.x1+i:M===b?t.z=l.z0-i:t.z=l.z1+i}f=!0}}if(!f)break;a=!0}let c=le;return t.x<c.x0+2&&(t.x=c.x0+2,a=!0),t.x>c.coastX-.4&&(t.x=c.coastX-.4,a=!0),t.z<c.z0+2&&(t.z=c.z0+2,a=!0),t.z>c.z1-2&&(t.z=c.z1-2,a=!0),a}ceilingAt(t,e,n,i=.25){let r=1/0,a=this.query(t-i,e-i,t+i,e+i);for(let o of a)o.t!==2&&(t<o.x0-i*.5||t>o.x1+i*.5||e<o.z0-i*.5||e>o.z1+i*.5||o.y0>n&&o.y0<r&&(r=o.y0));return r}ray(t,e,n,i,r,a,o){let c=t+i*o,h=n+a*o,u=this.query(Math.min(t,c)-.5,Math.min(n,h)-.5,Math.max(t,c)+.5,Math.max(n,h)+.5),f=o,l=this.inRiver(t,n);for(let m of u){if(l&&m.m===9||m.t===2&&m.r<.1||m.y1-m.y0<.3&&m.t!==1)continue;let p=Iv(t,e,n,i,r,a,m.x0,m.y0,m.z0,m.x1,m.t===1?Math.max(m.y0,m.y1):m.y1,m.z1);p>=0&&p<f&&(f=p)}let d=this.baseHeight(t,n);if(r<-1e-4){let m=(d+.05-e)/r;m>=0&&m<f&&(f=m)}return f}};function Dr(s,t,e){return s<t?t:s>e?e:s}function Tp(s,t,e,n,i,r){let a=i-e,o=r-n,c=a*a+o*o||1e-9,h=((s-e)*a+(t-n)*o)/c;return h=h<0?0:h>1?1:h,[e+a*h,n+o*h]}function Cv(s,t,e,n,i,r){let a=Tp(s,t,e,n,i,r);return(s-a[0])**2+(t-a[1])**2}function Iv(s,t,e,n,i,r,a,o,c,h,u,f){let l=-1/0,d=1/0,m=[[s,n,a,h],[t,i,o,u],[e,r,c,f]];for(let[p,x,g,_]of m){if(Math.abs(x)<1e-9){if(p<g||p>_)return-1;continue}let v=(g-p)/x,y=(_-p)/x;if(v>y){let b=v;v=y,y=b}if(v>l&&(l=v),y<d&&(d=y),l>d)return-1}return d<0?-1:l<0?0:l}var zt=.14,Ms="#c8402a";function Ep(s,t,e){let n={yoyogi:Lv,shiba:zv,asakusa:Dv}[s.kind];n&&n(s.block,t,e,new Lt(s.block.seed))}function Z0(s){return{x0:s.x0+s.sw.w,z0:s.z0+s.sw.n,x1:s.x1-s.sw.e,z1:s.z1-s.sw.s}}function J0(s,t,e,n,i=zt+.02,r="#ffffff"){s.reset().mat(n,0,pe).hex(r);for(let a=0;a<t.length-1;a++){let[o,c]=t[a],[h,u]=t[a+1],f=h-o,l=u-c,d=Math.hypot(f,l)||1,m=-l/d*e/2,p=f/d*e/2,x=f/d*e/2,g=l/d*e/2;s.quad(o-m-x,i,c-p-g,o+m-x,i,c+p-g,h+m+x,i,u+p+g,h-m+x,i,u-p+g,o/3,c/3,h/3,u/3)}}function Ap(s,t,e,n){for(let i of s)for(let r=0;r<i.pts.length-1;r++)if(Nc(t,e,i.pts[r][0],i.pts[r][1],i.pts[r+1][0],i.pts[r+1][1])<i.w/2+n)return!0;return!1}function $0(s,t,e,n,i,r=zt){let a=s.mb,o=n.range(.9,1.5),c=(i==="pine"?6:5)*o;a.at(t,r,e,n.next()*6.28).mat(T.BARK).hex("#4a3a2c").cyl(0,0,0,.3*o,.18*o,c,5,0);let h=i==="pine"?["#2c4628","#35502e","#28402a"]:i==="cherry"?["#f6c6d3","#f2b6c8","#f9d6e0"]:["#3e6a2c","#4a7834","#36602a","#527f3a","#2f5426"];a.mat(i==="cherry"?T.BLOSSOM:T.FOLIAGE,0,qe);let u=i==="pine"?3:2;for(let f=0;f<u;f++){let l=n.next()*6.28,d=f===0?0:n.range(.8,1.6)*o;i==="pine"?a.hex(n.pick(h)).blob(Math.cos(l)*d,c-.6+f*1.1*o,Math.sin(l)*d,2.2*o,.8*o,2*o,6,3,.25,t*7+e*3+f|0):a.hex(n.pick(h)).blob(Math.cos(l)*d,c+n.range(0,1.2)*o,Math.sin(l)*d,n.range(2.4,3.2)*o,n.range(2,2.8)*o,n.range(2.4,3.2)*o,6,4,.28,t*7+e*3+f|0)}a.reset(),s.box(t-.3*o,r,e-.3*o,t+.3*o,r+c,e+.3*o)}function kc(s,t,e,n,i,r,a,o={}){let c=s.mb,h=new Gt(t,e,n),u=o.base||1.2,f=o.col||Ms,l=o.wall||"#efe8dc",d=o.roof||T.ROOF_TILE_GREY,m=o.roofC||"#ffffff";c.at(t,0,e,n).white(),c.mat(T.STONE_PATH).hex("#a8a296").box(-i/2-1,0,-r/2-1,i/2+1,u,r/2+1,{tile:2}),h.box(s,-i/2-1,0,-r/2-1,i/2+1,u,r/2+1),c.box(-i/4,0,r/2+1,i/4,u*.5,r/2+1+u),h.ramp(s,-i/4,r/2+1,i/4,r/2+1+u*1.6,u,0,"+z"),c.mat(T.F_BLANK).hex(l).box(-i/2+.6,u,-r/2+.6,i/2-.6,u+a,r/2-.6),h.box(s,-i/2+.6,u,-r/2+.6,i/2-.6,u+a,r/2-.6);let p=Math.max(2,Math.round(i/4));for(let y=0;y<p;y++){let b=-i/2+.6+(i-1.2)*(y+.5)/p;c.mat(T.SHOJI,o.lit?1.2:0,0,.1).hex("#fff2dc").box(b-(i-1.2)/p/2+.25,u,r/2-.62,b+(i-1.2)/p/2-.25,u+a*.8,r/2-.58,{sides:4,top:!1})}c.mat(T.PAINT).hex(f);let x=Math.max(2,Math.round(i/3.2));for(let y=0;y<=x;y++){let b=-i/2+i*y/x;for(let S of[-r/2,r/2])c.cyl(b,u,S,.32,.3,a,8,0)}let g=Math.max(1,Math.round(r/3.2));for(let y=1;y<g;y++)for(let b of[-i/2,i/2])c.cyl(b,u,-r/2+r*y/g,.32,.3,a,8,0);c.box(-i/2-.4,u+a-.6,-r/2-.4,i/2+.4,u+a,r/2+.4),c.hex("#2e7a5a").box(-i/2-.8,u+a,-r/2-.8,i/2+.8,u+a+.5,r/2+.8);let _=o.roofH||Math.min(i,r)*.45,v=o.over||2.6;return c.mat(d).hex(m),Bc(c,-i/2-v,-r/2-v,i/2+v,r/2+v,u+a+.5,1.4,1.6),c.hipRoof(-i/2-v+1.6,-r/2-v+1.6,i/2+v-1.6,r/2+v-1.6,u+a+1.9,_,0,3),c.mat(T.ROOF_TILE_GREY).hex("#404448"),i>=r&&c.box(-i/2-v+1.6+(r+2*v-3.2)/2,u+a+1.9+_-.1,-.35,i/2+v-1.6-(r+2*v-3.2)/2,u+a+1.9+_+.6,.35),c.reset(),u+a+1.9+_}function Bc(s,t,e,n,i,r,a,o){let c=[[t,e],[n,e],[n,i],[t,i]],h=[[t+o,e+o],[n-o,e+o],[n-o,i-o],[t+o,i-o]];for(let u=0;u<4;u++){let f=(u+1)%4;s.quad(c[f][0],r+.25,c[f][1],c[u][0],r+.25,c[u][1],h[u][0],r+a,h[u][1],h[f][0],r+a,h[f][1],0,0,Math.hypot(c[f][0]-c[u][0],c[f][1]-c[u][1])/3,a/2),s.quad(c[u][0],r+.25,c[u][1],c[f][0],r+.25,c[f][1],h[f][0],r,h[f][1],h[u][0],r,h[u][1])}for(let u=0;u<4;u++){let f=(u+1)%4;s.quad(c[u][0],r,c[u][1],c[f][0],r,c[f][1],c[f][0],r+.25,c[f][1],c[u][0],r+.25,c[u][1])}}function Pv(s,t,e,n=5,i=9){let r=s.mb,a=1,o=i;r.at(t,0,e,0).mat(T.STONE_PATH).hex("#a8a296").box(-o/2-1.5,0,-o/2-1.5,o/2+1.5,a,o/2+1.5,{tile:2}),s.box(t-o/2-1.5,0,e-o/2-1.5,t+o/2+1.5,a,e+o/2+1.5),s.box(t-o/2,a,e-o/2,t+o/2,a+40,e+o/2);for(let c=0;c<n;c++){let h=c===0?4.4:3.2;r.mat(T.PAINT).hex(Ms).box(-o/2,a,-o/2,o/2,a+h,o/2),r.mat(T.SHOJI,1,0,.15).hex("#ffe8c8");for(let[f,l,d]of[[0,o/2+.01,0],[0,-o/2-.01,Math.PI],[o/2+.01,0,Math.PI/2],[-o/2-.01,0,-Math.PI/2]])r.at(t+f,0,e+l,d).box(-o*.18,a+.4,0,o*.18,a+h*.75,.02,{sides:4,top:!1});r.at(t,0,e,0);let u=2.4-c*.12;r.mat(T.PAINT).hex("#e8e0c8").box(-o/2-.3,a+h-.4,-o/2-.3,o/2+.3,a+h,o/2+.3),r.mat(T.ROOF_TILE_GREY).hex("#ffffff"),Bc(r,-o/2-u,-o/2-u,o/2+u,o/2+u,a+h,1.3,u+.1),a+=h+1.1,o*=.88}r.mat(T.ROOF_TILE_GREY).hex("#ffffff").hipRoof(-o/2-1,-o/2-1,o/2+1,o/2+1,a-1.1,2.2,0,2),r.mat(T.METAL).hex("#8a7a40").cyl(0,a+1,0,.25,.15,9,6,1);for(let c=0;c<9;c++)r.cyl(0,a+2+c*.8,0,.6,.6,.12,8,3);r.reset(),s.light(t,6,e+i,Ct("#ffd6a0"),2,16,.05,{pool:6,halo:0}),s.gb.wallPool(t,a/2,e+i/2+.1,0,1,i,a,Ct("#ffb070"),.25,.05)}function Hc(s,t,e,n,i,r,a,o={}){let c=s.mb,h=new Gt(t,e,n);c.at(t,0,e,n).mat(T.STONE_PATH).hex("#a8a296").box(-i/2,0,-r/2,i/2,.4,r/2,{tile:2}),c.mat(T.PAINT).hex(o.col||Ms);let u=[-i/2+.5,-i/6,i/6,i/2-.5];for(let f of u)for(let l of[-r/2+.5,0,r/2-.5])c.cyl(f,.4,l,.4,.36,a*.48,8,0),h.box(s,f-.4,0,l-.4,f+.4,a*.48,l+.4);c.mat(T.F_BLANK).hex("#3a2a22");for(let f of[-1,1])c.box(f>0?i/6+.4:-i/2+.5,.4,-r/2+.6,f>0?i/2-.5:-i/6-.4,a*.45,-r/2+1.2),h.box(s,f>0?i/6+.4:-i/2+.5,.4,-r/2+.6,f>0?i/2-.5:-i/6-.4,a*.45,r/2-.6);c.mat(T.PAINT).hex(o.col||Ms).box(-i/2-.4,a*.48,-r/2-.4,i/2+.4,a*.48+.8,r/2+.4),c.mat(T.ROOF_TILE_GREY).hex("#ffffff"),Bc(c,-i/2-2,-r/2-2,i/2+2,r/2+2,a*.48+.8,1.2,2),o.upper!==!1?(c.mat(T.PAINT).hex(o.col||Ms).box(-i/2+1,a*.48+1.6,-r/2+1,i/2-1,a*.8,r/2-1),c.mat(T.SHOJI,.9,0,.12).hex("#ffe6c0").box(-i/2+2,a*.52+1.6,r/2-.99,i/2-2,a*.76,r/2-.98,{sides:4,top:!1}),c.mat(T.ROOF_TILE_GREY).hex("#ffffff"),Bc(c,-i/2-1.5,-r/2-1.5,i/2+1.5,r/2+1.5,a*.8,1.3,2.2),c.hipRoof(-i/2+.7,-r/2+.7,i/2-.7,r/2-.7,a*.8+1.3,a*.2,0,3)):c.hipRoof(-i/2+0,-r/2+0,i/2,r/2,a*.48+2,a*.25,0,3),c.reset()}function Lv(s,t,e,n){let i=t.mb,r=Z0(s),a=(r.x0+r.x1)/2,o={precinct:{x0:a-48,x1:a+48,z0:r.z0+22,z1:r.z0+118},pond:{x:r.x0+70,z:r.z1-110,rx:28,rz:18},lawn:{x0:a+30,x1:r.x1-10,z0:r.z1-170,z1:r.z1-20}},c=[{pts:[[a,r.z1+4],[a,o.precinct.z1]],w:11,layer:T.GRAVEL},{pts:[[r.x1+4,(r.z0+r.z1)/2-40],[a+30,(r.z0+r.z1)/2-40],[a,(r.z0+r.z1)/2-20]],w:7,layer:T.GRAVEL},{pts:[[a,r.z1-70],[o.pond.x+30,o.pond.z+4],[o.pond.x-32,o.pond.z+26],[r.x0-4,o.pond.z+40]],w:5,layer:T.STONE_PATH},{pts:[[a,r.z1-60],[a+50,r.z1-100],[a+60,r.z1-150],[a+30,r.z1-190],[a,r.z1-200]],w:4.5,layer:T.STONE_PATH},{pts:[[r.x0-4,(r.z0+r.z1)/2-60],[a-50,(r.z0+r.z1)/2-50],[a,(r.z0+r.z1)/2-30]],w:5,layer:T.GRAVEL}];for(let m of c)J0(i,m.pts,m.w,m.layer,zt+.02+(m.layer===T.STONE_PATH?.01:0),m.layer===T.GRAVEL?"#f0ece4":"#ffffff");i.reset().mat(T.GRASS,0,pe).hex("#c8e0a8").flat(o.lawn.x0,o.lawn.z0,o.lawn.x1,o.lawn.z1,zt+.01,4);{let{x:m,z:p,rx:x,rz:g}=o.pond,_=20;i.reset().mat(T.WATER_DARK,0,pe|Qt).hex("#40525c");for(let S=0;S<_;S++){let M=S/_*Math.PI*2,w=(S+1)/_*Math.PI*2;i.quad(m,zt+.03,p,m+Math.cos(w)*x,zt+.03,p+Math.sin(w)*g,m+Math.cos(w)*x,zt+.03,p+Math.sin(w)*g,m+Math.cos(M)*x,zt+.03,p+Math.sin(M)*g)}i.mat(T.STONE_PATH).hex("#8a867c");for(let S=0;S<_;S++){let M=S/_*Math.PI*2,w=(S+1)/_*Math.PI*2,A=[m+Math.cos(M)*(x+1.2),p+Math.sin(M)*(g+1.2)],E=[m+Math.cos(w)*(x+1.2),p+Math.sin(w)*(g+1.2)],R=[m+Math.cos(M)*x,p+Math.sin(M)*g],L=[m+Math.cos(w)*x,p+Math.sin(w)*g];i.quad(R[0],zt+.25,R[1],L[0],zt+.25,L[1],E[0],zt+.25,E[1],A[0],zt+.25,A[1]),i.wall(L[0],L[1],R[0],R[1],zt,zt+.25,0,0,1,.1)}i.mat(T.PAINT).hex(Ms);let v=m-4,y=p-g-2,b=p+g+2;for(let S=0;S<10;S++){let M=S/10,w=(S+1)/10,A=zt+.3+Math.sin(M*Math.PI)*1.4,E=zt+.3+Math.sin(w*Math.PI)*1.4,R=y+(b-y)*M,L=y+(b-y)*w;i.mat(T.WOOD).hex("#8a6440").quad(v-1.2,A,R,v-1.2,E,L,v+1.2,E,L,v+1.2,A,R),i.mat(T.PAINT).hex(Ms).beam(v-1.2,A+.9,R,v-1.2,E+.9,L,.1,.1).beam(v+1.2,A+.9,R,v+1.2,E+.9,L,.1,.1),t.ramp(v-1.2,zt,Math.min(R,L),v+1.2,Math.max(A,E),Math.max(R,L),E>A?2:3)}for(let S=0;S<_;S++){let M=S/_*Math.PI*2,w=(S+1)/_*Math.PI*2,A=m+Math.cos(M)*(x+.3),E=p+Math.sin(M)*(g+.3),R=m+Math.cos(w)*(x+.3),L=p+Math.sin(w)*(g+.3);Math.abs((A+R)/2-v)<2||t.seg(A,E,R,L,0,1,.3)}c.push({pts:[[m-x-4,p],[m+x+4,p]],w:g*2+6})}let h=o.precinct;i.reset().mat(T.GRAVEL,0,pe).hex("#f4f0e8").flat(h.x0,h.z0,h.x1,h.z1,zt+.02,3);let u=(m,p,x,g)=>{i.reset().mat(T.F_BLANK).hex("#7a5a3e").box(m,zt,p,x,zt+3.6,g),i.mat(T.ROOF_TILE_GREEN).hex("#ffffff").gableRoof(m,p,x,g,zt+3.6,1.2,x-m>g-p,.9,3),t.box(m,0,p,x,zt+4.8,g)},f=7;u(h.x0,h.z0,h.x1,h.z0+1.6),u(h.x0,h.z0,h.x0+1.6,h.z1),u(h.x1-1.6,h.z0,h.x1,h.z1),u(h.x0,h.z1-1.6,a-f,h.z1),u(a+f,h.z1-1.6,h.x1,h.z1),Hc(t,a,h.z1-.8,0,f*2+2,7,11,{col:"#7a5a3e",upper:!1}),kc(t,a,h.z0+22,0,30,18,6.5,{col:"#6e4e34",wall:"#e8dcc4",roof:T.ROOF_TILE_GREEN,roofH:7,over:3.4,lit:!0}),kc(t,a,h.z0+50,0,22,10,5,{col:"#6e4e34",wall:"#e8dcc4",roof:T.ROOF_TILE_GREEN,roofH:4.5,over:2.8,lit:!0,base:.8});for(let m of[-1,1]){let p=a+m*26,x=h.z0+72;dn(t,p,x,"zelkova",1.9,zt),i.reset().mat(T.WHITE).hex("#e8dcc0").cyl(p,zt+1.6,x,.55,.55,.12,8,0),Hs(t,a+m*10,h.z0+66,1.4,.05),Hs(t,a+m*10,h.z1-10,1.4,.05)}for(let m of[-6,-2,2,6])Fn(t,a+m,zt+5.2,h.z0+56.2,.05,1.3,"lantern");Ja(t,a,r.z1-12,0,12,12,"#6a5444"),Ja(t,a,h.z1+60,0,13,13.5,"#6a5444"),Ja(t,a,h.z1+14,0,10,10,"#6a5444");{let m=h.z1+70,p=m+26,x=["#e8e0d0","#c8402a","#2a4a8a","#e8c040","#f0f0f0","#3a7a4a"];for(let g of[-1,1]){let _=a+g*8.6;i.reset().mat(T.WOOD).hex("#5a4030").box(_-.9,zt,m,_+.9,zt+.6,p);for(let v=0;v<3;v++)for(let y=0;y<15;y++){let b=m+1+y*1.65+v%2*.8;b>p-.8||(i.mat(T.PAINT).hex(x[(y*3+v*5+(g>0?1:0))%x.length]),i.at(_,zt+.6+v*1.15+.55,b,0),i.box(-.55,-.55,-.75,.55,.55,.75),i.reset())}t.box(_-.9,0,m,_+.9,zt+4.2,p)}}for(let m=h.z1+4;m<r.z1-6;m+=18)for(let p of[-1,1])m>h.z1+68&&m<h.z1+98||Hs(t,a+p*7.2,m,1.2,.05+n.next()*.1);for(let m of c.slice(1,5))for(let p=0;p<m.pts.length-1;p++){let[x,g]=m.pts[p],[_,v]=m.pts[p+1],y=Math.hypot(_-x,v-g);for(let b=8;b<y-4;b+=26){let S=x+(_-x)*b/y,M=g+(v-g)*b/y,w=-(v-g)/y,A=(_-x)/y,E=(b/26|0)%2?1:-1;Dn(t,S+w*E*(m.w/2+.6),M+A*E*(m.w/2+.6),Math.atan2(-w*E,-A*E),"classic",.05+n.next()*.15)}}for(let m=0;m<8;m++)Qn(i,o.lawn.x0+8+m*9,o.lawn.z1+2,Math.PI);vs(t,r.x1-2,(r.z0+r.z1)/2-46,-Math.PI/2,2);let l=(m,p)=>m>h.x0-6&&m<h.x1+6&&p>h.z0-6&&p<h.z1+6||m>o.lawn.x0&&m<o.lawn.x1&&p>o.lawn.z0&&p<o.lawn.z1||((m-o.pond.x)/(o.pond.rx+6))**2+((p-o.pond.z)/(o.pond.rz+6))**2<1?!0:Ap(c,m,p,3.5),d=8.5;for(let m=r.x0+4;m<r.x1-3;m+=d)for(let p=r.z0+4;p<r.z1-3;p+=d){let x=m+n.range(-3,3),g=p+n.range(-3,3);if(l(x,g)||n.chance(.18))continue;let _=n.next();$0(t,x,g,n,_<.25?"pine":"broad")}for(let m=o.lawn.x0+6;m<o.lawn.x1;m+=14)for(let p of[o.lawn.z0+4,o.lawn.z1-4])dn(t,m+n.range(-2,2),p,"cherry",n.range(1.1,1.4),zt)}function zv(s,t,e,n){let i=t.mb,r=Z0(s),a=r.x1-120,o=r.z0+140;Nv(t,a,o,200),i.reset().mat(T.PLAZA,0,pe).hex("#ffffff").flat(a-34,o-30,a+34,o+42,zt+.02,4);let c=r.x0+70,h=r.z0+130;kc(t,c,h,0,30,24,8,{roof:T.ROOF_TILE_GREY,roofH:9,over:3.6,lit:!0,base:2}),Hc(t,c,r.z1-8,0,20,10,18);let u=[{pts:[[c,r.z1+4],[c,h+16]],w:9,layer:T.STONE_PATH},{pts:[[a,r.z1+4],[a,o+42]],w:9,layer:T.PLAZA},{pts:[[c,(h+r.z1)/2+20],[a-34,o+20]],w:6,layer:T.STONE_PATH},{pts:[[r.x1+4,o],[a+34,o]],w:7,layer:T.PLAZA}];for(let l of u)J0(i,l.pts,l.w,l.layer,zt+.025);for(let l=h+20;l<r.z1-14;l+=12)for(let d of[-1,1])Hs(t,c+d*6,l,1,.05+n.next()*.1);for(let l=0;l<24;l++){let d=c-30+l%12*1.4,m=h+30+Math.floor(l/12)*1.6;i.reset().mat(T.CONCRETE).hex("#9a968e").cyl(d,zt,m,.22,.18,.7,6,0),i.blob(d,zt+.85,m,.17,.2,.17,6,4,0,l),i.mat(T.PAINT).hex("#d02a20").cyl(d,zt+.45,m,.25,.2,.22,6,0),i.mat(T.PAINT).hex("#f0e8d8"),i.beam(d,zt+1.15,m,d+.01,zt+1.5,m+.01,.02,.02)}for(let l of u)for(let d=0;d<l.pts.length-1;d++){let[m,p]=l.pts[d],[x,g]=l.pts[d+1],_=Math.hypot(x-m,g-p);for(let v=6;v<_-3;v+=22){let y=m+(x-m)*v/_,b=p+(g-p)*v/_,S=-(g-p)/_,M=(x-m)/_;for(let w of[-1,1])Dn(t,y+S*w*(l.w/2+.6),b+M*w*(l.w/2+.6),Math.atan2(-S*w,-M*w),"classic",.05+n.next()*.15)}}let f=(l,d)=>Math.abs(l-a)<38&&d>o-34&&d<o+46||Math.abs(l-c)<26&&Math.abs(d-h)<22||Math.abs(l-c)<18&&d>r.z1-18||l>c-32&&l<c-12&&d>h+28&&d<h+34||Dc(e.rail,l,d)<12?!0:Ap(u,l,d,3);for(let l=r.x0+4;l<r.x1-3;l+=9)for(let d=r.z0+4;d<r.z1-3;d+=9){let m=l+n.range(-3,3),p=d+n.range(-3,3);if(f(m,p)||n.chance(.3))continue;let x=n.next();$0(t,m,p,n,x<.25?"cherry":x<.4?"pine":"broad")}}function Nv(s,t,e,n){let i=s.mb,r=g=>g<150?3.6+18*Math.pow(1-g/150,2):3.6-(g-150)*.045,a=[];for(let g=0;g<=170;g+=g<30?5:6)a.push(g);let o=g=>Math.floor(g/25)%2===0?"#e8501e":"#f2f0ea";i.reset();let c=(g,_,v,y,b,S,M)=>i.beam(t+g,_,e+v,t+y,b,e+S,M,M);for(let g=0;g<a.length-1;g++){let _=a[g],v=a[g+1],y=r(_),b=r(v),S=o((_+v)/2);i.mat(T.PAINT,.55,0,0).hex(S);let M=_<60?1.4:.9,w=R=>[[-R,-R],[R,-R],[R,R],[-R,R]],A=w(y),E=w(b);for(let R=0;R<4;R++)c(A[R][0],_,A[R][1],E[R][0],v,E[R][1],M);for(let R=0;R<4;R++){let L=(R+1)%4;c(A[R][0],_,A[R][1],E[L][0],v,E[L][1],.35),c(A[L][0],_,A[L][1],E[R][0],v,E[R][1],.35),c(E[R][0],v,E[R][1],E[L][0],v,E[L][1],.45)}}i.mat(T.PAINT,.55,0,0).hex("#e8501e");for(let g=0;g<4;g++){let _=r(0),v=[[-_,-_],[_,-_],[_,_],[-_,_]],y=v[g],b=v[(g+1)%4];for(let S=0;S<8;S++){let M=S/8,w=(S+1)/8,A=18+Math.sin(M*Math.PI)*9,E=18+Math.sin(w*Math.PI)*9,R=r(A),L=r(E),N=R/_,P=L/_;c((y[0]+(b[0]-y[0])*M)*N,A-9,(y[1]+(b[1]-y[1])*M)*N,(y[0]+(b[0]-y[0])*w)*P,E-9,(y[1]+(b[1]-y[1])*w)*P,.8)}}let h=(g,_,v)=>{i.mat(T.F_GLASS_DARK,0,Qt,1).hex("#ffffff");let y=_*2/3.4,b=v/3.4;i.wall(t+_,e-_,t-_,e-_,g,g+v,0,0,y/4,b/4),i.wall(t+_,e+_,t+_,e-_,g,g+v,0,0,y/4,b/4),i.wall(t-_,e+_,t+_,e+_,g,g+v,0,0,y/4,b/4),i.wall(t-_,e-_,t-_,e+_,g,g+v,0,0,y/4,b/4),i.mat(T.WHITE,2.4,0,0).hex("#fff2dc"),i.box(t-_-.05,g+.4,e-_-.05,t+_+.05,g+1,e+_+.05,{top:!1}),i.mat(T.PAINT).hex("#f2f0ea").box(t-_-.4,g-1,e-_-.4,t+_+.4,g,e+_+.4,{bottom:!0}),i.box(t-_-.4,g+v,e-_-.4,t+_+.4,g+v+.8,e+_+.4)};h(90,r(90)+2.5,8),h(150,r(150)+1.6,5),i.mat(T.PAINT,.55,0,0).hex("#f2f0ea").cyl(t,170,e,1.2,.8,14,6,1),i.hex("#e8501e").cyl(t,184,e,.7,.3,n-184,6,1),i.reset();let u=Ct("#ff2a1a");for(let g of[n,170,152,96])s.light(t,g+.5,e,u,1,1,0,{always:!0,pool:0,halo:1.6,haloI:1.2});for(let[g,_]of[[-1,-1],[1,-1],[1,1],[-1,1]])s.light(t+g*22,2,e+_*22,Ct("#ffb060"),3,30,0,{pool:8,halo:1.2,haloI:.6}),s.box(t+g*21.6-1.6,0,e+_*21.6-1.6,t+g*21.6+1.6,30,e+_*21.6+1.6);i.mat(T.F_GLASS_TEAL,0,0,.9).hex("#ffffff");let f=t-16,l=t+16,d=e-12,m=e+12,p=15;i.wall(l,d,f,d,0,p,0,0,32/3.4/4,p/3.4/4),i.wall(l,m,l,d,0,p,0,0,24/3.4/4,p/3.4/4),i.wall(f,m,l,m,0,p,0,0,32/3.4/4,p/3.4/4),i.wall(f,d,f,m,0,p,0,0,24/3.4/4,p/3.4/4),i.mat(T.ROOF_CONCRETE).white().flat(f,d,l,m,p,6),s.box(f,0,d,l,p,m);let x=St.company&&St.company[3];x&&s.sb.reset().mat(0,1.6,0,.1).white().sign(t,p-3.2,m+.05,14,14/x.aspect,0,x)}function Dv(s,t,e,n){let i=t.mb,r=t.sb,a=Z0(s),o=Math.round((a.x0+a.x1)/2+12),c=a.z1-6,h=a.z1-120,u=a.z0+50;J0(i,[[o,a.z1+4],[o,u+18]],9,T.STONE_PATH,zt+.02),i.reset().mat(T.STONE_PATH,0,pe).hex("#e8e4dc").flat(o-40,u+16,o+40,h-6,zt+.015,3),Hc(t,o,c,0,13,8,12,{upper:!1});{let m=St.lantern[1];r.reset().at(o,2,c,0).mat(0,1,0,0).white(),r.cylUV(0,0,0,.9,1.75,.9,3.6,12,m.u0,m.v0,m.u1,m.v1),r.reset(),i.reset().mat(T.METAL).hex("#1a1a1a").cyl(o,2-.15,c,1,1,.25,12,3).cyl(o,2+3.55,c,1,1,.25,12,3),i.reset(),t.light(o,2+1.8,c+2.5,Ct("#ff6a3a"),2.2,10,0,{pool:4.5,halo:2.2,haloI:.5})}let f=d=>{let m=o+d*5.5,p=5.5;for(let x=c-12;x>h+12;x-=4.2){let g=d>0?m:m-p,_=d>0?m+p:m,v=d>0?-Math.PI/2:Math.PI/2,y=Gt.forRect({x0:g,z0:x-4,x1:_,z1:x},d>0?"w":"e");y.use(i).mat(T.F_BLANK).hex("#f0e8dc").box(0,zt,-p,4,zt+3.6,0,{top:!1}),i.mat(n.chance(.5)?T.G_SHOP:T.G_WOODSHOP,0,0,n.range(.5,1)).white().wall(.2,.01,3.8,.01,zt,zt+2.6,0,0,1,1),i.mat(T.ROOF_TILE_GREY).white().gableRoof(-.1,-p-.2,4.1,.4,zt+3.6,1,!0,.2,3),i.mat(T.PAINT).hex(Ms).box(-.05,zt+2.6,-.1,4.05,zt+3,.05),i.reset(),t.box(Math.min(g,_),0,x-4,Math.max(g,_),zt+4.6,x);let b=St.kanban[Math.floor(n.next()*St.kanban.length)];r.reset(),y.use(r).mat(0,.9,0,.1).white().sign(2,zt+2.62,.08,3.4,3.4/b.aspect>.4?.4:3.4/b.aspect,0,b),r.reset(),Fn(t,y.wx(.3,.4),zt+2,y.wz(.3,.4),.05+n.next()*.1,.8),y.light(t,2,zt+2.2,1,Ct("#ffd8a8"),1.2,6,.05,{pool:2.4,halo:0})}};f(1),f(-1);for(let d=c-16;d>h+14;d-=20){i.reset().mat(T.METAL).hex("#3a3a3a"),i.beam(o-5.3,zt+5.4,d,o+5.3,zt+5.4,d,.15,.15);for(let m=-2;m<=2;m++)Fn(t,o+m*1.8,zt+4.3,d,.05,.9,"lantern")}Hc(t,o,h,0,22,11,20),kc(t,o,u,0,34,28,9,{roof:T.ROOF_TILE_GREY,roofH:12,over:4.5,lit:!0,base:2.2}),i.reset().mat(T.METAL).hex("#4a4038").cyl(o,zt,u+34,1.4,1.6,1.2,8,1),i.cyl(o,zt+1.2,u+34,.4,.4,.8,6,0),i.hipRoof(o-1.2,u+32.8,o+1.2,u+35.2,zt+2,.9,.3,1),t.box(o-1.6,0,u+32.4,o+1.6,2.6,u+35.6),Pv(t,o-30,h-30,5,9);for(let d of[-1,1])Hs(t,o+d*12,u+30,1.8,.05);let l=(d,m)=>Math.abs(d-o)<16&&m>h-10||Math.abs(d-o)<44&&m>u-26&&m<h+8||Math.abs(d-(o-30))<10&&Math.abs(m-(h-30))<10||Dc(e.rail,d,m)<12;for(let d=a.x0+4;d<a.x1-3;d+=9)for(let m=a.z0+4;m<a.z1-3;m+=9){let p=d+n.range(-3,3),x=m+n.range(-3,3);if(l(p,x)||n.chance(.35))continue;let g=n.next();g<.3?dn(t,p,x,"ginkgo",n.range(1.2,1.6),zt):$0(t,p,x,n,g<.55?"pine":g<.75?"cherry":"broad")}for(let d=u+18;d<h-8;d+=16)for(let m of[-1,1])Dn(t,o+m*40,d,m>0?-Math.PI/2:Math.PI/2,"lantern",.05+n.next()*.1)}var Gc=2.4,Wt=ce.y,Ce=ce.y-1.2,fe=ce.y+1.1,Rp=76,It={x0:-9,x1:8,o0:7.6,o1:10.4};function j0(s,t){let e=s.rail.total;for(let n of s.stations){let i=Math.abs(t-n.s);if(i=Math.min(i,e-i),i<Rp+2)return n}return null}function Q0(s,t,e,n=1){let i=s.chunkAt(t,e);for(let r of i.roads)if(t>r.x0-n&&t<r.x1+n&&e>r.z0-n&&e<r.z1+n)return!0;return!1}function Fv(s){let t=s.rail,e=t.pts,n=e.length,i=[],r=0,a=o=>{let c=e[o%n],h=e[(o+1)%n],u=h[0]-c[0],f=h[1]-c[1],l=Math.hypot(u,f);return[u/l,f/l]};for(;r<n;){let o=a(r),c=r+1,h=!!j0(s,r*t.step);for(;c<n;){let l=a(c);if(Math.abs(l[0]-o[0])+Math.abs(l[1]-o[1])>1e-4||!!j0(s,c*t.step)!==h||c-r>40)break;c++}let u=e[r],f=e[c%n];i.push({ax:u[0],az:u[1],bx:f[0],bz:f[1],dx:o[0],dz:o[1],s0:r*t.step,s1:c*t.step,station:h,straight:c-r>1||Math.abs(o[0])>.9999||Math.abs(o[1])>.9999}),r=c}return i}function Cp(s,t){let e=t.mb,n=ce.half,i=Fv(s);s.railRuns=i;for(let a of i){let o=-a.dz,c=a.dx,h=Math.hypot(a.bx-a.ax,a.bz-a.az),u=(g,_)=>[g===0?a.ax+o*_:a.bx+o*_,g===0?a.az+c*_:a.bz+c*_],f=a.straight?0:.05,l=a.ax-a.dx*f,d=a.az-a.dz*f,m=a.bx+a.dx*f,p=a.bz+a.dz*f,x=(g,_)=>[g===0?l+o*_:m+o*_,g===0?d+c*_:p+c*_];e.reset().white(),e.mat(T.CONCRETE).hex("#b4b0a8");for(let[g,_]of[[-n,-4.4],[4.4,n]]){let v=x(0,g),y=x(1,g),b=x(1,_),S=x(0,_);e.quad(v[0],Wt,v[1],S[0],Wt,S[1],b[0],Wt,b[1],y[0],Wt,y[1],0,0,1,h/4)}e.mat(T.RAIL_TRACK).white();for(let g of[-Gc,Gc]){let _=x(0,g-2),v=x(1,g-2),y=x(1,g+2),b=x(0,g+2);e.quad(_[0],Wt-.02,_[1],b[0],Wt-.02,b[1],y[0],Wt-.02,y[1],v[0],Wt-.02,v[1],0,a.s0/4,1,a.s0/4+h/4),e.mat(T.METAL).hex("#9aa0a6");for(let S of[-.533,.533]){let M=g+S,w=x(0,M-.035),A=x(1,M-.035),E=x(1,M+.035),R=x(0,M+.035);e.quad(w[0],Wt+.16,w[1],R[0],Wt+.16,R[1],E[0],Wt+.16,E[1],A[0],Wt+.16,A[1]),e.hex("#4a4440").quad(A[0],Wt,A[1],w[0],Wt,w[1],w[0],Wt+.16,w[1],A[0],Wt+.16,A[1]),e.quad(R[0],Wt,R[1],E[0],Wt,E[1],E[0],Wt+.16,E[1],R[0],Wt+.16,R[1]),e.hex("#9aa0a6")}e.mat(T.RAIL_TRACK).white()}e.mat(T.CONCRETE).hex("#a29e96");{let g=x(0,-n),_=x(1,-n),v=x(1,n),y=x(0,n);e.wall(_[0],_[1],g[0],g[1],Ce,Wt,0,0,h/4,.3),e.wall(y[0],y[1],v[0],v[1],Ce,Wt,0,0,h/4,.3),e.hex("#7e7a74").quad(g[0],Ce,g[1],_[0],Ce,_[1],v[0],Ce,v[1],y[0],Ce,y[1],0,0,h/4,3)}if(!a.station){e.mat(T.CONCRETE).hex("#bcb8b0");for(let g of[-1,1]){let _=g*n,v=g*(n-.3),y=x(0,_),b=x(1,_),S=x(1,v),M=x(0,v),w=Wt+1.2;g>0?(e.wall(y[0],y[1],b[0],b[1],Wt,w,0,0,h/4,.3),e.wall(S[0],S[1],M[0],M[1],Wt,w,0,0,h/4,.3)):(e.wall(b[0],b[1],y[0],y[1],Wt,w,0,0,h/4,.3),e.wall(M[0],M[1],S[0],S[1],Wt,w,0,0,h/4,.3)),e.quad(y[0],w,y[1],b[0],w,b[1],S[0],w,S[1],M[0],w,M[1]),t.seg(a.ax+o*g*(n-.15),a.az+c*g*(n-.15),a.bx+o*g*(n-.15),a.bz+c*g*(n-.15),Ce,w,.18)}}if(a.straight&&(Math.abs(a.dx)>.999||Math.abs(a.dz)>.999))t.box(Math.min(a.ax,a.bx)-Math.abs(o)*n,Ce,Math.min(a.az,a.bz)-Math.abs(c)*n,Math.max(a.ax,a.bx)+Math.abs(o)*n,Wt,Math.max(a.az,a.bz)+Math.abs(c)*n);else for(let g=0;g<=h;g+=1.6){let _=a.ax+a.dx*g,v=a.az+a.dz*g;for(let y=-n+1.2;y<=n-1.2+1e-6;y+=2.3){let b=_+o*y,S=v+c*y;t.box(b-1.25,Ce,S-1.25,b+1.25,Wt,S+1.25)}}}let r=s.rail;s.railPiers=[];for(let a=0;a<r.total;a+=20){let o=j0(s,a),c=Math.floor(a/r.step),h=r.pts[c%r.pts.length],u=r.pts[(c+1)%r.pts.length],f=u[0]-h[0],l=u[1]-h[1],d=Math.hypot(f,l),m=f/d,p=l/d,x=-p,g=m,_=Math.atan2(-p,m);if(o||Q0(s,h[0],h[1],1.5)||(e.at(h[0],0,h[1],_).mat(T.CONCRETE).hex("#aaa69e"),e.box(-.9,0,-1.2,.9,Ce-.9,1.2,{tile:4}),e.box(-1,Ce-.9,-ce.half+.5,1,Ce,ce.half-.5,{tile:4,bottom:!0}),e.reset(),new Gt(h[0],h[1],_).box(t,-.9,-1,-1.2,.9,Ce,1.2),s.railPiers.push({x:h[0],z:h[1],yaw:_,h:Ce-.9})),Math.round(a/20)%2===0){e.at(h[0],0,h[1],_).mat(T.METAL).hex("#7a8088");let v=o?[-4.2,4.2]:[-(ce.half-.6),ce.half-.6];for(let y of v)e.box(-.12,Wt,y-.12,.12,Wt+6.2,y+.12);e.box(-.08,Wt+5.6,v[0],.08,Wt+5.8,v[1]),e.reset();for(let y of v)t.box(h[0]+x*y-.15,Wt,h[1]+g*y-.15,h[0]+x*y+.15,Wt+6.2,h[1]+g*y+.15)}}e.reset().mat(T.METAL).hex("#2a2a2a");for(let a of i){let o=-a.dz,c=a.dx;for(let h of[-Gc,Gc])e.beam(a.ax+o*h,Wt+5.3,a.az+c*h,a.bx+o*h,Wt+5.3,a.bz+c*h,.03,.03),e.beam(a.ax+o*h,Wt+5.75,a.az+c*h,a.bx+o*h,Wt+5.75,a.bz+c*h,.025,.025)}for(let a of s.stations)Ov(s,t,a)}function Ov(s,t,e){let n=t.mb,i=t.sb,r=e.dirx,a=e.dirz,o=Math.atan2(-a,r),c=new Gt(e.x,e.z,o),h=(g=0)=>(n.at(e.x,g,e.z,o),n),u=(g,_,v,y,b,S,M=!0)=>{n.box(g,_,v,y,b,S),M&&c.box(t,g,_,v,y,b,S)},f=Rp;h().white(),n.mat(T.CONCRETE).hex("#aaa69e");for(let g of[-1,1]){let _=g>0?7:-13,v=g>0?13:-7,y=g>0?It.o0:-It.o1,b=g>0?It.o1:-It.o0;u(-f,Ce,_,It.x0,Wt,v),u(It.x1,Ce,_,f,Wt,v),u(It.x0,Ce,_,It.x1,Wt,Math.min(y,b)===y?y:b),g>0?u(It.x0,Ce,It.o1,It.x1,Wt,13):u(It.x0,Ce,-It.o0,It.x1,Wt,-7)}n.mat(T.PLAZA).hex("#c8c6c0");for(let g of[-1,1]){let _=g>0?4:-11.6,v=g>0?11.6:-4,y=g>0?It.o0:-It.o1,b=g>0?It.o1:-It.o0;u(-f+4,Wt,_,It.x0,fe,v),u(It.x1,Wt,_,f-4,fe,v),u(It.x0,Wt,_,It.x1,fe,y),u(It.x0,Wt,b,It.x1,fe,v);let S=g>0?4.5:-4.8,M=g>0?4.8:-4.5;n.mat(T.TACTILE).hex("#f0c419").box(-f+4,fe,S,f-4,fe+.01,M,{sides:0}),n.mat(T.WHITE).hex("#e8e8e8").box(-f+4,fe,g>0?4:-4.15,f-4,fe+.01,g>0?4.15:-4,{sides:0}),n.mat(T.PLAZA).hex("#c8c6c0"),n.mat(T.F_BLANK).hex("#d8d4cc");let w=g>0?11.6:-12,A=g>0?12:-11.6;u(-f,Wt,w,f,fe+1.3,A),n.mat(T.METAL).hex("#9aa4ac");let E=g>0?It.o0:-It.o1,R=g>0?It.o1:-It.o0;u(It.x0,fe,E-.05,It.x1,fe+1.05,E+.05),u(It.x0,fe,R-.05,It.x1,fe+1.05,R+.05),u(It.x0-.1,fe,E,It.x0,fe+1.05,R);let L=.14,N=fe,P=Math.round((N-L)/.18);n.mat(T.CONCRETE).hex("#c4c0b8");for(let W=0;W<P;W++){let V=It.x0+(It.x1-It.x0)*W/P,$=It.x0+(It.x1-It.x0)*(W+1)/P,J=L+(N-L)*W/P,pt=L+(N-L)*(W+1)/P;n.quad(V,J,E,V,J,R,V,pt,R,V,pt,E),n.flat(V,Math.min(E,R),$,Math.max(E,R),pt,2)}n.hex("#a8a49c");for(let W of[E,R])(W===E?-1:1)<0?n.quad(It.x1,L,W,It.x0,L,W,It.x0,L+.3,W,It.x1,N,W):n.quad(It.x0,L,W,It.x1,L,W,It.x1,N,W,It.x0,L+.3,W);c.ramp(t,It.x0,E,It.x1,R,L,N,"+x"),n.mat(T.METAL).hex("#b8c0c6");for(let W of[E+.08,R-.08])n.beam(It.x0,L+.95,W,It.x1,N+.95,W,.05,.05);n.mat(T.METAL).hex("#8a9298");let U=g>0?3.8:-12.2,G=g>0?12.2:-3.8;for(let W=-60;W<=60;W+=12){if(W>It.x0-1&&W<It.x1+1)continue;let V=g*10.9;u(W-.15,fe,V-.15,W+.15,fe+3.6,V+.15)}n.mat(T.ROOF_METAL).hex("#9aa2a8").box(-62,fe+3.6,U,62,fe+3.85,G,{bottom:!0});for(let W=-56;W<=56;W+=8)n.mat(T.WHITE,1.5,0,.05).hex("#f4f8ff").box(W-1.4,fe+3.5,g*7.8-.1,W+1.4,fe+3.58,g*7.8+.1,{bottom:!0}),W%16===0&&c.light(t,W,fe+3.4,g*7.8,Ct("#eef4ff"),2.2,11,.05,{pool:4.5,groundY:fe+.01,halo:.4,haloI:.4});let O=hi["station_"+e.id];if(O){i.at(e.x,0,e.z,o).mat(0,1.6,0,.05).white();for(let W of[-40,-16,24,48])i.sign(W,fe+2.35,g*8.9,2.4,.6,g>0?Math.PI:0,O,!0),n.mat(T.METAL).hex("#555"),n.box(W-.9,fe+2.95,g*8.9-.02,W-.88,fe+3.6,g*8.9+.02),n.box(W+.88,fe+2.95,g*8.9-.02,W+.9,fe+3.6,g*8.9+.02);i.reset()}n.mat(T.WOOD).hex("#8a6a4a");for(let W of[-30,12,36])u(W-1.2,fe,g*10.6-.25,W+1.2,fe+.45,g*10.6+.25);n.mat(T.PAINT).hex("#d84030"),u(-50,fe,g*11-.4,-49,fe+1.85,g*11+.4),n.mat(T.WHITE,2.2,ve).hex("#e8eef8").box(-49.9,fe+.9,g*11-.42,-49.1,fe+1.7,g*11+.42,{top:!1})}n.mat(T.F_BLANK).hex("#d0ccc4");for(let g=-36;g<=36;g+=6)for(let _ of[-9,0,9])_!==0&&g>It.x0-2&&g<It.x1+1||(h().mat(T.WHITE,1.5,0,0).hex("#f0f4ff").box(g-1.2,Ce-.06,_-.25,g+1.2,Ce-.02,_+.25,{bottom:!0,top:!1}),g%12===0&&_!==0&&c.light(t,g,Ce-.3,_,Ct("#eef2ff"),2,10,0,{pool:4.2,groundY:.16,halo:.35,haloI:.3}));h().mat(T.F_BLANK).hex("#e4e0d8"),u(-40,0,-13.4,40,Ce,-13),i.at(e.x,0,e.z,o).mat(0,1.4,0,0).white();for(let g=-34;g<=34;g+=5.5){let _=St.poster[Math.abs(Math.round(g*3+e.s))%St.poster.length];i.sign(g,1.2,-12.98,1.4,1.9,0,_)}i.reset(),h().mat(T.METAL).hex("#c8ccd0");for(let g of[-1,1])for(let _=0;_<6;_++){let v=g*(1.8+_*1.6);Math.abs(v)>12.4||(u(-14.5,.14,v-.2,-12.5,1.15,v+.2),n.mat(T.WHITE,2.4,ve).hex(_%2?"#40ff80":"#ffffff").box(-12.75,1.15,v-.12,-12.5,1.2,v+.12),n.mat(T.METAL).hex("#c8ccd0"))}h().mat(T.CONCRETE).hex("#aaa69e");for(let g=-f+6;g<=f-6;g+=15)for(let _ of[-12.6,0,12.6]){if(Math.abs(_)>1&&g>It.x0-2.5&&g<It.x1+1)continue;let v=c.wx(g,_),y=c.wz(g,_);Q0(s,v,y,.8)||u(g-.6,0,_-.6,g+.6,Ce,_+.6)}let l=hi["stationbig_"+e.id];l&&(i.at(e.x,0,e.z,o).mat(0,2.2,ve,0).white(),i.sign(0,Ce+.2,13.06,16,16/l.aspect,Math.PI,l,!1),i.sign(0,Ce+.2,-13.06,16,16/l.aspect,0,l,!1),i.reset(),c.light(t,0,Ce+1.5,15.5,Ct("#c8ffd8"),2.2,14,0,{pool:6,halo:0,always:!0,poolI:.3}));let d=t.rng,m=(g,_)=>[c.wx(g,_),c.wz(g,_)],p=(g,_)=>{let[v,y]=m(g,_);return Q0(s,v,y,2)?null:[v,y]};for(let[g,_]of[[-24,22],[24,22],[-24,40],[24,40],[-8,46],[10,46]]){let v=p(g,_);v&&(n.reset().mat(T.CONCRETE).hex("#8a8680").box(v[0]-1,.14,v[1]-1,v[0]+1,.55,v[1]+1),t.box(v[0]-1,0,v[1]-1,v[0]+1,.55,v[1]+1),dn(t,v[0],v[1],d.chance(.5)?"zelkova":"cherry",1.1,.55))}for(let[g,_]of[[-14,30],[14,30]]){let v=p(g,_);v&&Dn(t,v[0],v[1],o,"classic",.05)}for(let[g,_,v]of[[-6,26,0],[6,26,0],[0,36,Math.PI]]){let y=p(g,_);y&&Qn(n,y[0],y[1],o+v)}let x=p(-14,18);if(x){let[g,_]=x;n.reset().mat(T.STONE_PATH).hex("#9a968c").box(g-.8,.14,_-.5,g+.8,1.2,_+.5),n.at(g,1.2,_,o+Math.PI/2).mat(T.METAL).hex("#5a4a32"),n.blob(0,.45,0,.55,.32,.25,6,4,.05,3),n.blob(.55,.85,0,.2,.22,.18,6,4,.05,4),n.box(.6,.85,-.15,.85,.95,.15);for(let[v,y]of[[-.35,-.15],[-.35,.15],[.35,-.15],[.35,.15]])n.box(v-.05,0,y-.05,v+.05,.4,y+.05);n.reset(),t.box(g-.8,0,_-.5,g+.8,2.2,_+.5)}for(let g=-3;g<=3;g++){let _=p(g*2.5,14.5);_&&Tc(n,_[0],_[1])}}function tf(s,t){let e=Rr[t];return e&&e.length?e[Math.floor(s.next()*e.length)]:null}var ef=["#ffffff","#f0f6e8","#e2eed6","#f6f2e0","#d8e6c8","#fff8ec"];function Wc(s,t,e,n,i,r,a,o,c,h=0,u=0,f=.02,l=!1,d=!1){if(!t)return;let m=a,p=-r,x=Math.cos(h),g=Math.sin(h),_=m*x,v=g,y=p*x,b=-m*g,S=x,M=-p*g,w=o/2,A=c/2,E=(Dt,mt)=>{let Kt=(mt+1)/2,Ue=f+u*Kt;return[e+_*Dt*w+b*mt*A+r*Ue,n+v*Dt*w+S*mt*A,i+y*Dt*w+M*mt*A+a*Ue]},R=E(-1,-1),L=E(1,-1),N=E(1,1),P=E(-1,1),U=L[0]-R[0],G=L[1]-R[1],O=L[2]-R[2],W=P[0]-R[0],V=P[1]-R[1],$=P[2]-R[2],J=G*$-O*V,pt=O*W-U*$,Ft=U*V-G*W,j=Math.hypot(J,pt,Ft)||1;J/=j,pt/=j,Ft/=j,s.grow(4,6);let xt=s.flags;s.flags=d?qe:0;let bt=s.vert(R[0],R[1],R[2],J,pt,Ft,t.u0,t.v0);s.vert(L[0],L[1],L[2],J,pt,Ft,t.u1,t.v0),s.flags=l?qe:0,s.vert(N[0],N[1],N[2],J,pt,Ft,t.u1,t.v1),s.vert(P[0],P[1],P[2],J,pt,Ft,t.u0,t.v1),s.tri(bt,bt+1,bt+2),s.tri(bt,bt+2,bt+3),s.flags=xt}function nf(s,t,e,n,i,r,a,o=1.6){let c=s.dm,h=s.mb,u=i-n,f=a-r;if(u<.3||f<.5)return;let l=Math.min(160,Math.round(u*f*o)),d=(n+i)/2;c.reset();for(let p=0;p<l;p++){let x=Math.pow(t.next(),1.35),g=r+x*f,_=u/2*(1-.55*x)*(.75+t.next()*.5),v=d+(t.next()*2-1)*_;if(v<n-.2||v>i+.2)continue;let y=t.range(.5,.95)*(1-.3*x),b=e.ax+e.dx*v,S=e.az+e.dz*v;c.hex(t.pick(ef)),Wc(c,tf(t,"ivy"),b,g,S,e.nx,e.nz,y,y,t.range(-.6,.6),t.range(.04,.3),t.range(.02,.09))}h.reset().mat(T.WOOD).hex("#4a3a28");let m=Math.max(1,Math.round(u/1.2));for(let p=0;p<m;p++){let x=n+(p+.5)/m*u,g=[];for(let _=r;_<r+f*t.range(.5,.9);_+=.6)x+=t.range(-.25,.25),g.push([e.ax+e.dx*x+e.nx*.03,_,e.az+e.dz*x+e.nz*.03]);g.length>1&&h.cable(g,.018,3)}}function sf(s,t,e,n,i,r,a,o=.06){let c=s.dm;c.reset();let h=Math.max(1,Math.round((i-n)/.32));for(let u=0;u<h;u++){if(t.chance(.25))continue;let f=n+(u+t.range(.1,.9))/h*(i-n),l=a*t.range(.45,1),d=t.range(.32,.5),m=e.ax+e.dx*f,p=e.az+e.dz*f;c.hex(t.pick(ef)),Wc(c,tf(t,"vine"),m,r-l/2+.08,p,e.nx,e.nz,d,l,t.range(-.06,.06),-.04,o+t.range(0,.06),!1,!0)}}function rf(s,t,e,n,i,r=1){let a=s.dm,o=tf(t,"weed");if(!o)return;a.reset().hex(t.pick(ef));let c=t.range(.3,.5)*r,h=c*.75,u=t.next()*Math.PI;for(let f=0;f<2;f++){let l=u+f*Math.PI/2,d=Math.sin(l),m=Math.cos(l);Wc(a,o,e,n+h/2,i,d,m,c,h,0,0,0,!0,!1),Wc(a,o,e,n+h/2,i,-d,-m,c,h,0,0,0,!0,!1)}}function Vc(s,t,e,n,i,r=1){s.reset().mat(T.CONCRETE).hex(t.pick(["#9a5a3a","#b86a42","#7a7a76","#d8d4cc","#5a6a8a","#3a3a3a"])).cyl(e,n,i,.09*r,.12*r,.17*r,6,1);let a=t.next();s.mat(T.FOLIAGE,0,qe).hex(t.pick(["#4a7a34","#3f6b2e","#5a8a3a","#2f5a28","#6a9a44"])),a<.6?s.blob(e,n+.24*r,i,.15*r,.13*r,.15*r,5,3,.35,Math.round(e*31+i*17)):(s.cyl(e,n+.15*r,i,.05*r,.03*r,.3*r,5,1),s.blob(e,n+.42*r,i,.09*r,.07*r,.09*r,5,3,.3,Math.round(e*13))),t.chance(.3)&&s.hex(t.pick(["#e8506a","#f0d040","#f4f0f0","#d070c0","#ff8a3a"])).blob(e+.04*r,n+.34*r,i,.05*r,.05*r,.05*r,4,2,.2,3)}function Ip(s,t,e,n,i,r,a){s.reset().mat(T.CONCRETE).hex(t.pick(["#a8a49c","#8a8680","#6a5a4a","#b8b0a0"])).box(e,a,n,i,a+.45,r),s.mat(T.DIRT??T.CONCRETE).hex("#4a3a2a").box(e+.06,a+.4,n+.06,i-.06,a+.43,r-.06);let o=Math.max(1,Math.round(Math.max(i-e,r-n)/.5)),c=i-e>r-n;s.mat(T.FOLIAGE,0,qe);for(let h=0;h<o;h++){let u=(h+.5)/o,f=c?e+(i-e)*u:(e+i)/2,l=c?(n+r)/2:n+(r-n)*u,d=t.range(.3,.48),m=d*t.range(.8,1.5);s.hex(t.pick(["#3f6b2e","#4a7a34","#5a8a3a","#2f5a28","#6a8a3a"])).blob(f+t.range(-.1,.1),a+.42+m*.75,l+t.range(-.1,.1),d,m,d,7,4,.22,h+Math.round(e*7))}}var Ws=.14,Uv={house:.75,apaato:.9,izakaya:.85,machiya:.8,pencil:.6,commercial:.55,warehouse:.9,apartment:.55,konbini:.25,hotel:.4,office:.3,dept:.25,tower:.12},kv=new Set(["house","apaato","izakaya","machiya","pencil","commercial","warehouse"]),Bv=new Set([T.F_APT_BALCONY,T.F_APT_CORRIDOR,T.F_WOOD_MACHIYA]),Gn={sides:14,bottom:!0},Gs={sides:14},Hv={sides:14,top:!1},Pp={sides:4,bottom:!0},Np={residential:1,oldtown:1,mixed:.75,upscale:.55,neon:.35,entertainment:.3,office:.3,towers:.15,harbor:.45},Gv=new Set([T.F_APT_BALCONY,T.F_APT_CORRIDOR]);function Te(s,t){let e=Rr[t];return e&&e.length?e[Math.floor(s.next()*e.length)]:null}function Ei(s,t,e,n,i,r,a,o,c,h=1,u=.012){if(!t)return;let f=a*o/2,l=-r*o/2,d=e+r*u,m=i+a*u;s.mat(0,0,0,h),s.quad(d-f,n-c/2,m-l,d+f,n-c/2,m+l,d+f,n+c/2,m+l,d-f,n+c/2,m-l,t.u0,t.v0,t.u1,t.v1)}function rn(s,t,e,n,i,r,a,o,c=1,h=0){if(!t)return;let u=Math.cos(o),f=Math.sin(o),l=u*r/2,d=f*r/2,m=f*a/2,p=-u*a/2;s.mat(0,0,h,c),s.quad(e-l-m,n,i-d-p,e+l-m,n,i+d-p,e+l+m,n,i+d+p,e-l+m,n,i-d+p,t.u0,t.v0,t.u1,t.v1)}function Dp(s,t,e){for(let n of s.lots)n.b&&Yv(n.b,t,e);for(let n of s.blocks)ay(n,t,e);for(let n of s.edges)oy(n,t,e,s);for(let n of s.nodes)ly(n,t,e);Vv(s,t,e),Xv(s,t,e)}var Wv={neon:.75,entertainment:.85,harbor:.95,mixed:.5,residential:.16,oldtown:.12,office:.12,upscale:.02,towers:.05};function af(s,t,e){let n=Wv[e]??.3,i=Fa(s*.011,t*.011,71),r=Xt((i-.36)/.4,0,1);return n*r*r*(3-2*r)*1.5}var Fp=(s,t,e)=>wr(Math.round(s*10),Math.round(e*10),Math.round(t*10));function Vv(s,t,e){if(!s.spots||!s.spots.length)return;let n=t.dm;for(let i of s.spots){let r=new Lt(Fp(i.x,i.y,i.z)),a=af(i.x,i.z,e.districtAt(i.x,i.z).type),o=i.nz,c=-i.nx,h=(d,m,p,x,g,_,v="#ffffff")=>{n.hex(v),Ei(n,Te(r,d),i.x+o*m,p,i.z+c*m,i.nx,i.nz,x,g,1,_)};if(i.kind==="pole"){r.chance(.15+.5*a)&&h("stickers",0,i.y+r.range(-.4,.2),.2,.24,.006),r.chance(.08+.3*a)&&h("flyer",0,i.y+r.range(-.1,.3),.2,.27,.01,r.chance(.3)?"#e8e4d8":"#ffffff"),r.chance(.06+.12*a)&&h("poster",0,i.y+r.range(-.3,.1),.22,.31,.012);continue}let u=i.w/2,f=i.h/2;if(i.w<.25||i.h<.12)continue;if(i.h>.5&&r.chance(a*.45)&&h("buff",r.range(-u*.2,u*.2),i.y+r.range(-f*.2,f*.2),i.w*r.range(.6,.95),i.h*r.range(.4,.7),.005),i.h>.5&&r.chance(a*.8)){let d=Math.min(i.w*.95,r.range(.6,1.1));h("tag",r.range(-u+d/2,u-d/2),i.y+r.range(-f*.4,f*.3),d,d*.375,.008)}let l=r.chance(.25+.6*a)?r.int(1,a>.6?4:2):0;for(let d=0;d<l;d++){let m=Math.min(r.range(.16,.26),i.w*.8);h("stickers",r.range(-u+m/2,u-m/2),i.y+r.range(-f*.6,f*.6),m,m*1.2,.011+d*.001)}i.h>.5&&r.chance(.06+.1*a)&&h("flyer",r.range(-u*.5,u*.5),i.y+r.range(0,f*.4),.2,.27,.014)}}function Xv(s,t,e){let n=e.railPiers;if(!n)return;let i=t.dm,r=t.gm;for(let a of n){if(a.x<s.x0||a.x>=s.x1||a.z<s.z0||a.z>=s.z1)continue;let o=new Lt(Fp(a.x,1,a.z)^1310),c=Math.max(.35,af(a.x,a.z,e.districtAt(a.x,a.z).type)+.35),h=Math.cos(a.yaw),u=Math.sin(a.yaw),f=h,l=-u,d=u,m=h,p=[[f,l,.9,2.4],[-f,-l,.9,2.4],[d,m,1.2,1.8],[-d,-m,1.2,1.8]];for(let[x,g,_,v]of p){let y=a.x+x*_,b=a.z+g*_,S=g,M=-x,w=(E,R,L,N,P,U,G,O="#ffffff",W=1)=>{E.hex(O),Ei(E,Te(o,R),y+S*L,N,b+M*L,x,g,P,U,W,G)};if(w(r,"streak",o.range(-v/4,v/4),a.h-1.6,v*.6,3.2,.006,"#ffffff",.45),v>2&&o.chance(.08*c)){w(i,"mural",0,1.9,v-.1,(v-.1)*.5,.008);continue}o.chance(c*.7)&&w(i,"buff",o.range(-.2,.2),o.range(1,1.6),v*o.range(.6,.95),o.range(.8,1.4),.006);let A=Math.round(c*o.range(.5,3));for(let E=0;E<A;E++){let R=o.range(.7,Math.min(1.6,v-.2));w(i,"tag",o.range(-v/2+R/2,v/2-R/2),o.range(.7,2.3),R,R*.375,.009+E*.001)}if(o.chance(.3*c)){let E=o.int(1,4),R=o.range(-v/2+.4,v/2-.4-(E-1)*.48);for(let L=0;L<E;L++)w(i,"poster",R+L*.48,o.range(1.45,1.6),.46,.65,.013+L*.001,o.chance(.5)?"#d8d4cc":"#ffffff")}o.chance(.4*c)&&w(i,"stickers",o.range(-v/3,v/3),o.range(1.2,1.8),.24,.29,.015),o.chance(.5)&&w(i,"crackweed",o.range(-v/4,v/4),.07,Math.min(v,1.4),.5,.01)}}}function Yv(s,t,e){if(!s.shells.length)return;let n=new Lt(s.seed^27947),i=Xt((Uv[s.type]??.5)+n.range(-.15,.15),0,1),r=kv.has(s.type),a={b:s,d:t,rng:n,old:i,small:r,city:e,mossy:(s.dt==="oldtown"||s.dt==="residential")&&i>.5};a.sillCol=n.pick(["#d8d4cc","#c8c4bc","#b8b4ac","#e2ded6"]),a.frameCol=n.pick(["#c0c4c8","#a8acb0","#8a8e92","#d0d0cc","#5a5650"]),a.grilles=r&&n.chance(.55),a.shutters=(s.type==="house"||s.type==="apaato")&&n.chance(.75),a.hoods=(s.type==="house"||s.type==="apaato"||s.type==="izakaya")&&n.chance(.5),a.louvres=(s.type==="office"||s.type==="hotel")&&n.chance(.35),a.pipeCol=n.pick(["#8a8a86","#c8c4b8","#5a5048","#9aa0a0","#d8d4c8"]);let o=new Lt(s.seed^40673);a.grng=o,a.G=Np[s.dt]??.5,a.overgrown=r&&i>.6&&o.chance(.05*a.G+.008),a.overgrown&&(a.mossy=!0),a.heat=af((s.fp.x0+s.fp.x1)/2,(s.fp.z0+s.fp.z1)/2,s.dt)*(.45+i)*(s.type==="warehouse"?1.4:1);let c=s.fp;a.nbr=[];for(let h of s.lot.block.lots){let u=h.b;if(!(!u||u===s))for(let f of u.shells)f.x1>c.x0-3&&f.x0<c.x1+3&&f.z1>c.z0-3&&f.z0<c.z1+3&&a.nbr.push(f)}for(let h of s.shells){let u=W0(h),f=h.y0<.5;for(let l of s.shells)l!==h&&a.nbr.push(l);for(let l of u){if(!l.M||l.len<.8||(l.yaw=Math.atan2(l.nx,l.nz),l.dx=l.nz,l.dz=-l.nx,l.front=l.k===s.front,l.hidden=Jv(a,h,l),l.hidden>=.99))continue;let d=l.M.meta;d.curtain?Qv(a,h,l):d.ribbons?ty(a,h,l):d.wins&&!Bv.has(l.f.L)&&jv(a,h,l),f&&l.hidden<.5&&iy(a,h,l),sy(a,h,l,f),qv(a,h,l,f)}a.nbr.length-=s.shells.length-1,h.pitched?Kv(a,h):ey(a,h,f),h.annex&&!h.pitched&&!h.shed&&o.chance(.4)&&Lp(a,h)}s.type==="office"&&s.shells.length>1&&o.chance(.5*a.G+.2)&&Lp(a,s.shells[0],s.shells[1]),s.type==="apartment"&&s.local&&Zv(a)}function qv(s,t,e,n){let{d:i,b:r}=s,a=s.grng,o=s.G,c={ax:e.ax,az:e.az,dx:e.dx,dz:e.dz,nx:e.nx,nz:e.nz},h=t.y1,f=!e.M.meta.wins;if(n&&e.hidden<.6&&!Gv.has(e.f.L)){let l=s.overgrown?1:(f?.32:.08)*o*(.4+s.old);e.front&&!s.overgrown&&(l*=.45);let d=s.overgrown?Math.max(1,Math.round(e.len/4)):1;for(let p=0;p<d;p++){if(!a.chance(l))continue;let x=s.overgrown?a.range(2.2,5):a.range(.9,Math.min(4.5,e.len)),g=a.range(0,Math.max(0,e.len-x)),_=s.overgrown?Math.min(h-.1,t.y0+(h-t.y0)*a.range(.65,1)):Math.min(h-.3,t.y0+a.range(1.6,f?7:3));nf(i,a,c,g,g+x,t.y0+.05,_,s.overgrown?2.1:1.5)}let m=Math.round(e.len/3.5*o*(.25+s.old)*(s.overgrown?3:1));for(let p=0;p<m;p++){let x=a.range(.2,Math.max(.3,e.len-.2));e.front&&r.lot.touch&&r.lot.touch[e.k]&&!s.overgrown&&a.chance(.6)||rf(i,a,c.ax+c.dx*x+c.nx*.1,Ws,c.az+c.dz*x+c.nz*.1,a.range(.6,1.2))}}if(!t.pitched&&e.hidden<.5&&h<26&&(s.overgrown||a.chance(.1*o*s.old))){let l=a.range(.8,Math.min(4,e.len)),d=a.range(0,Math.max(0,e.len-l)),m=t.hasParapet;sf(i,a,c,d,d+l,h+(m?.95:.05),a.range(1,s.overgrown?4.5:2.6),m?.24:.08)}}function Kv(s,t){let{d:e,b:n,grng:i}=s,r=e.mb,a=t.pitched==="gableFront"?.6:.5,o=t.x1-t.x0,c=t.z1-t.z0,h=t.pitched==="gableFront"?n.front==="n"||n.front==="s":o>c,u=t.pitched==="hip",f=t.y1-.05,l=i.pick(["#8a8a86","#c8c4b8","#5a5048","#3a3a3a","#a8a090"]);r.reset().mat(T.PAINT).hex(l);let d=[];(u||h)&&d.push({ax:t.x0-a,az:t.z0-a+.05,bx:t.x1+a,bz:t.z0-a+.05,wall:t.z0,k:"n"},{ax:t.x0-a,az:t.z1+a-.05,bx:t.x1+a,bz:t.z1+a-.05,wall:t.z1,k:"s"}),(u||!h)&&d.push({ax:t.x0-a+.05,az:t.z0-a,bx:t.x0-a+.05,bz:t.z1+a,wall:t.x0,k:"w"},{ax:t.x1+a-.05,az:t.z0-a,bx:t.x1+a-.05,bz:t.z1+a,wall:t.x1,k:"e"});for(let m of d){r.pipe(m.ax,f,m.az,m.bx,f,m.bz,.055,5);let p=i.chance(.5)?.12:.88,x=m.ax+(m.bx-m.ax)*p,g=m.az+(m.bz-m.az)*p,_=m.k==="w"?-1:m.k==="e"?1:0,v=m.k==="n"?-1:m.k==="s"?1:0,y=_?m.wall+_*.09:Xt(x,t.x0+.2,t.x1-.2),b=v?m.wall+v*.09:Xt(g,t.z0+.2,t.z1-.2);r.pipeLine([[x,f,g],[y,f-.45,b],[y,Ws+.25,b],[y+_*.14,Ws+.08,b+v*.14]],.04,5)}r.reset()}function Lp(s,t,e=null){let{d:n,grng:i}=s,r=n.mb,a=t.y1,o=.3,c=(u,f,l,d)=>!e||l<e.x0-.3||u>e.x1+.3||d<e.z0-.3||f>e.z1+.3,h=[[t.x0+o,t.z0+o,t.x1-o,t.z0+o+.6],[t.x0+o,t.z1-o-.6,t.x1-o,t.z1-o],[t.x0+o,t.z0+o+.8,t.x0+o+.6,t.z1-o-.8],[t.x1-o-.6,t.z0+o+.8,t.x1-o,t.z1-o-.8]];for(let[u,f,l,d]of h){if(l-u<.5||d-f<.5||!i.chance(e?.8:.55))continue;let m=l-u>d-f,p=m?l-u:d-f;for(let x=0;x<p-.8;x+=i.range(2.2,3.6)){let g=Math.min(i.range(1.2,2.4),p-x),_=m?[u+x,f,u+x+g,d]:[u,f+x,l,f+x+g];c(..._)&&Ip(r,i,_[0],_[1],_[2],_[3],a)}}for(let u=0;u<i.int(1,5);u++){let f=i.range(t.x0+.6,t.x1-.6),l=i.range(t.z0+.6,t.z1-.6);c(f-.3,l-.3,f+.3,l+.3)&&Vc(r,i,f,a,l,i.range(1.2,2))}r.reset()}function Zv(s){let{b:t,d:e}=s,n=new Lt(t.seed^47644),i=e.mb,r=Gt.forRect(t.fp,t.front),a=r.W,o=r.D,c=t.fh,h=t.floors,u=t.corrFront,f=t.stairW,l=f&&u?a-f:a,d=Math.max(1,Math.round(l/5.5)),m=l/d,p=u?-o:0,x=u?-1:1,g=r.wx(0,p),_=r.wz(0,p),v={ax:g,az:_,dx:r.c,dz:-r.s,nx:x*r.s,nz:x*r.c},y=(S,M,w)=>[r.wx(S,M),w,r.wz(S,M)],b=["#f4d8e0","#d8e8f4","#f4ecd0","#e0f0d8","#f0f0f0","#e8d0f0","#ffd8b0"];for(let S=1;S<h;S++){let M=S*c,w=M+1.05;for(let A=0;A<d;A++){let E=A*m+.3,R=(A+1)*m-.3;if(!(R-E<1)){if(n.chance(.12+.12*s.G)){let L=n.range(E,R-.8);sf(e,n,v,L,Math.min(R,L+n.range(.8,2)),w+.05,n.range(.6,1.8),.04)}if(n.chance(.22+.1*s.G)){let L=n.int(1,4),N=n.range(E,Math.max(E+.01,R-L*.35));for(let P=0;P<L;P++){let[U,G,O]=y(N+P*n.range(.28,.4),p-x*.06,w);Vc(i,n,U,G,O,n.range(.7,1))}}if(n.chance(.07)){let L=n.range(E,Math.max(E+.01,R-1.3)),N=n.range(.9,1.3);r.use(i).mat(T.WHITE).hex(n.pick(b));let P=p+x*.04;u?(i.box(L,w-.75,P-.05,L+N,w+.06,P),i.box(L,w,P,L+N,w+.07,P+.2)):(i.box(L,w-.75,P,L+N,w+.06,P+.05),i.box(L,w,P-.2,L+N,w+.07,P)),i.reset()}if(n.chance(.12)){let L=n.range(E,Math.max(E+.01,R-1.4)),N=n.range(1,Math.min(2.4,R-L)),P=p-x*.25;r.use(i).mat(T.WOOD).hex(n.pick(["#b89a64","#a8885a","#c4a874"])),i.box(L,M+n.range(1.4,2),Math.min(P,P+.02*x),L+N,M+c-.25,Math.max(P,P+.02*x)),i.reset()}if(n.chance(.05)){let L=E,N=R-E,P=M+c-.25,U=M+c-.75;r.use(i).mat(T.PAINT).hex(n.pick(["#2a7a4a","#d8642a","#2a5ab8","#c83a3a","#e8e0d0"]));let G=p-x*.1,O=p+x*.55;i.quad(L,P,G,L+N,P,G,L+N,U,O,L,U,O),i.quad(L+N,P,G,L,P,G,L,U,O,L+N,U,O),i.reset()}if(n.chance(.06)){let L=n.range(E+.3,R-.3),[N,P,U]=y(L,p+x*.1,w+.25);i.reset().mat(T.WHITE).hex("#e8e8e4"),i.at(N,P,U,Math.atan2(v.nx,v.nz)+n.range(-.5,.5)).cyl(0,-.18,.12,.2,.26,.06,9,1),i.mat(T.METAL).hex("#6a6a6a").box(-.02,-.3,-.12,.02,0,.1),i.reset()}}}}}function Jv(s,t,e){let n=0,i=5,r=t.y0+1.5;for(let a=0;a<i;a++){let o=(a+.5)/i*e.len,c=e.ax+e.dx*o+e.nx*1.2,h=e.az+e.dz*o+e.nz*1.2;for(let u of s.nbr)if(!(r<u.y0||r>u.y1)&&c>u.x0&&c<u.x1&&h>u.z0&&h<u.z1){n++;break}}return n/i}function $v(s,t,e,n){let i=t.ax+t.dx*e+t.nx*1.2,r=t.az+t.dz*e+t.nz*1.2;for(let a of s.nbr)if(n>=a.y0&&n<=a.y1&&i>a.x0&&i<a.x1&&r>a.z0&&r<a.z1)return!0;return!1}function jv(s,t,e){let{d:n,rng:i,b:r}=s,a=n.mb,o=r.type==="house"||r.type==="apaato"||r.type==="apartment"||r.type==="izakaya",c=s.sillCol,h=s.frameCol,u=42,f=0;jd(t,e,(l,d,m,p,x,g,_)=>{if(f++>600)return;let v=(d-e.ax)*e.dx+(m-e.az)*e.dz,y=(p-e.ax)*e.dx+(x-e.az)*e.dz;if(e.hidden>0&&g<12&&$v(s,e,(v+y)/2,g))return;let b=y-v,S=_-g;if(b<.3||S<.3)return;let M=je(Math.round(d*10),Math.round(m*10),Math.round(g*10));a.at(e.ax,0,e.az,e.yaw),l.kind==="office"||l.kind==="shop"||l.kind==="karaoke"?a.mat(T.METAL).hex(h).box(v-.04,g-.06,0,y+.04,g-.005,.07,Pp):a.mat(T.CONCRETE).hex(c).box(v-.08,g-.09,0,y+.08,g-.02,.11,Pp),a.mat(T.METAL).hex(h);let w=.035;a.quad(v-w,_,w,y+w,_,w,y+w,_+w,w,v-w,_+w,w),a.quad(v,_,0,y,_,0,y,_,w,v,_,w),a.quad(v-w,g-.02,w,v,g-.02,w,v,_,w,v-w,_,w),a.quad(v,g,w,v,g,0,v,_,0,v,_,w),a.quad(y,g-.02,w,y+w,g-.02,w,y+w,_,w,y,_,w),a.quad(y,g,0,y,g,w,y,_,w,y,_,0);let A=g<9;if(l.kind==="home"){if(s.shutters&&S>.7?(a.mat(T.METAL).hex("#b8b8b0").rbox(v-.06,_+.04,0,y+.06,_+.3,.17,.03,1,.02),M<.5&&a.box(y+.04,g-.02,0,y+Math.min(.5,b*.35),_+.04,.12,Gs),M>.82&&a.hex("#a8a8a0").box(v,g,.03,y,_,.06,Gs)):s.hoods&&S>.5&&(a.mat(T.METAL).hex("#9a9a94"),a.quad(v-.1,_+.3,0,y+.1,_+.3,0,y+.1,_+.18,.38,v-.1,_+.18,.38),a.quad(v-.1,_+.18,.38,y+.1,_+.18,.38,y+.1,_+.3,0,v-.1,_+.3,0),a.box(v-.1,_+.13,.36,y+.1,_+.18,.39,Gn)),s.grilles&&A&&b<2.2&&M>.3){a.mat(T.METAL).hex("#d0d0cc");let E=Math.max(3,Math.round(b/.12));for(let R=0;R<=E;R++){let L=v+b*R/E;a.box(L-.012,g-.02,.1,L+.012,_+.02,.124,R===0||R===E?Gs:Hv)}a.box(v-.02,_-.03,.04,y+.02,_+.02,.13,Gn),a.box(v-.02,g-.03,.04,y+.02,g+.02,.13,Gn)}if(o&&!e.front&&M>.86&&g>3){let E=v+b/2,R=g-.75;a.mat(T.METAL).hex("#6a6e72").box(E-.38,R-.05,0,E+.38,R,.34,Gn),Op(a,E,R,0),Ei(n.gm,Te(i,"rust"),e.ax+e.dx*E,R-.9,e.az+e.dz*E,e.nx,e.nz,.6,1.8,.5*s.old)}if(M>.6&&M<.6+.05+.08*s.G&&g<16){let E=Math.min(3,Math.max(1,Math.floor(b/.35)));for(let R=0;R<E;R++){let L=E===1?(v+y)/2:v+.15+R*(b-.3)/(E-1);Vc(a,s.grng,e.ax+e.dx*L+e.nx*.06,g-.02,e.az+e.dz*L+e.nz*.06,.6)}a.at(e.ax,0,e.az,e.yaw)}if(M>.05&&M<.1&&A){a.mat(T.WOOD).hex("#6a4a30").box(v+.05,g-.32,.1,y-.05,g-.1,.36,Gn),a.reset().mat(T.FOLIAGE,0,16).hex(i.pick(["#4a7a3a","#5a8a3a","#3a6a2a"]));for(let E=0;E<Math.max(2,Math.round(b/.35));E++){let R=v+.2+E*.35;if(R>y-.15)break;let L=e.ax+e.dx*R+e.nx*.23,N=e.az+e.dz*R+e.nz*.23;a.blob(L,g-.02,N,.18,.16,.14,5,3,.25,E+1),i.chance(.4)&&a.hex(i.pick(["#e8506a","#f0d040","#f4f0f0","#d070c0"])).blob(L+.05,g+.08,N,.06,.06,.06,4,2,.2,E),a.hex("#4a7a3a")}}}else l.kind==="office"&&s.louvres&&a.mat(T.METAL).hex("#c8ccd0").box(v-.15,_+.12,0,y+.15,_+.17,.55,Gn);M<s.old*.35&&Ei(n.gm,Te(i,"streak"),e.ax+e.dx*(v+b/2),g-.95,e.az+e.dz*(v+b/2),e.nx,e.nz,b*.9,1.7,.35+.4*s.old)},u),a.reset()}function Op(s,t,e,n){s.mat(T.WHITE).hex("#e4e2dc").rbox(t-.36,e,n+.02,t+.36,e+.55,n+.3,.04,1,.03),s.mat(T.GRATING).hex("#9a9a96").box(t-.3,e+.06,n+.3,t+.06,e+.48,n+.305,{sides:4,top:!1})}function Qv(s,t,e){let{d:n,b:i}=s,r=n.mb,a=e.M,o=a.meta.curtain,c=a.g?a.gTop:t.y0,h=Math.min(t.y1-.2,180),u=Math.round(a.uu1*o.bays);if(u<1)return;let f=e.len/u,l=e.f.fh||3.6;r.at(e.ax,0,e.az,e.yaw).mat(T.METAL).hex(s.frameCol==="#5a5650"?"#7a8088":"#aab2ba");let d=i.type==="tower"?.22:.12;for(let m=1;m<u;m++){let p=m*f;r.box(p-.04,c,0,p+.04,h,d,Gs)}for(let m=c+l;m<h-.5;m+=l)r.box(0,m-.06,0,e.len,m,.06,Gn);r.reset()}function ty(s,t,e){let{d:n}=s,i=n.mb,r=e.M,a=r.g?r.gTop:t.y0,o=1/r.vs,c=r.meta.ribbons;i.at(e.ax,0,e.az,e.yaw).mat(T.CONCRETE).hex("#e8e6e0");for(let h=0;h*o<t.y1-a;h++)for(let u of c){let f=a+(h+u.v0)*o,l=a+(h+u.v1)*o;l>t.y1-.1||l>120||(i.box(0,f-.12,0,e.len,f-.02,.16,Gn),i.box(0,l+.08,0,e.len,l+.14,.45,Gn))}i.reset()}function ey(s,t,e){let{d:n,b:i,rng:r}=s,a=n.mb,o=t.rc||[0,0,0,0],c=t.seg||2,h=i.type==="office"||i.type==="dept"||i.type==="tower"||i.type==="hotel";e&&(h||i.type==="commercial"||i.type==="apartment"||i.type==="konbini")&&(a.reset().mat(h?T.STONE_PATH:T.CONCRETE).hex(h?"#6a6662":"#a8a49c"),zp(a,t,o,c,0,h?.6:.35,h?.06:.04,!1)),!t.hasParapet&&i.type!=="apartment"&&i.type!=="warehouse"&&t.y1-t.y0>3&&(a.reset().mat(T.CONCRETE).hex(r.pick(["#d0ccc4","#bcb8b0","#e0dcd4"])),zp(a,t,o,c,t.y1-.32,t.y1+.02,h?.14:.08,!0))}function zp(s,t,e,n,i,r,a,o){let c=fi(t.x0,t.z0,t.x1,t.z1,e,n,a),h=fi(t.x0,t.z0,t.x1,t.z1,e,n,-.01);s.outlineWalls(c,i,r,2),s.outlineRing(c,h,r,2),o&&s.outlineRing(c,h,i,2,!0)}function ny(s,t){let{d:e,b:n}=s;if(!t.front||t.len<3||s.grng.next()>.3)return;let i=s.grng.chance(.5)?.35:t.len-.35,r=e.mb;r.at(t.ax,0,t.az,t.yaw).mat(T.PAINT).hex("#1d4f9f").box(i-.11,2.1,0,i+.11,2.55,.015,{sides:4,top:!1,bottom:!0}),r.hex("#f0f0f0").box(i-.08,2.38,.015,i+.08,2.43,.018,{sides:4,top:!1}).box(i-.08,2.2,.015,i+.08,2.3,.018,{sides:4,top:!1}),r.reset()}function iy(s,t,e){ny(s,e);let{d:n,b:i,rng:r,small:a}=s,o=n.mb,c=t.y1;if(c<3)return;let h=s.pipeCol,u=e.front?r.chance(.35)?[e.len-.35]:[]:r.chance(.6)?[.3,e.len-.3]:[r.chance(.5)?.3:e.len-.3];for(let f of u){if(f<.2||f>e.len-.2)continue;o.at(e.ax,0,e.az,e.yaw).mat(T.PAINT).hex(h);let l=c-.15;o.box(f-.11,l-.28,.02,f+.11,l,.26,Gn),o.pipe(f,.35,.14,f,l-.28,.14,.05,5),o.pipe(f,.35,.14,f,.18,.3,.05,5);for(let d=1.6;d<Math.min(l-.6,14);d+=3)o.hex("#6a6a66").box(f-.07,d,.02,f+.07,d+.05,.2,Gs).hex(h);if(o.reset(),rn(n.gm,Te(r,"stain"),e.ax+e.dx*f+e.nx*.35,Ws+.008,e.az+e.dz*f+e.nz*.35,.9,.9,r.next()*6,.35),s.G*(.3+s.old)>.4&&s.grng.chance(.28)){let d={ax:e.ax,az:e.az,dx:e.dx,dz:e.dz,nx:e.nx,nz:e.nz};nf(n,s.grng,d,f-.3,f+.3,Ws,Math.min(l-.3,s.grng.range(2,6.5)),2.2)}}if(!(e.front&&!a)){if(a&&r.chance(e.front?.35:.7)){let f=Xt(r.range(.8,e.len-.8),.5,e.len-.5);o.at(e.ax,0,e.az,e.yaw),o.mat(T.METAL).hex("#b8bcbe").box(f-.16,1,.02,f+.16,1.38,.2,Gn),o.mat(T.PAINT).hex("#d8b02a"),o.pipe(f-.08,.02,.12,f-.08,1,.12,.022,5),o.pipe(f+.08,1.38,.12,f+.08,1.7,.12,.022,5),o.pipe(f+.08,1.7,.12,f+.6,1.7,.12,.022,5);let l=f+.65;l<e.len-.3&&(o.mat(T.WHITE).hex("#d8dad6").rbox(l-.13,1.5,.02,l+.13,1.85,.15,.04,1,.03),o.mat(T.PAINT).hex("#c8c8c0").pipe(l,1.85,.06,l,c-.3,.06,.018,4)),o.reset()}if(!e.front&&(a||i.type==="apartment")&&e.len>3&&r.chance(.6)){let f=Xt(e.len*r.range(.3,.7),.4,e.len-.4),l=e.f.fh||3;o.at(e.ax,0,e.az,e.yaw).mat(T.METAL).hex("#c8c8c4");for(let d=2;d<Math.min(c-.6,30);d+=l)o.box(f-.14,d,0,f+.14,d+.22,.16,Gn),Ei(n.gm,Te(r,"streak"),e.ax+e.dx*f,d-.45,e.az+e.dz*f,e.nx,e.nz,.35,.9,.5*s.old+.2);o.reset()}if(!e.front&&a&&e.len>3&&r.chance(.45)){let f=Xt(r.range(1,e.len-1),.5,e.len-.5);o.at(e.ax,0,e.az,e.yaw),o.mat(T.CONCRETE).hex("#a8a49c").box(f-.45,0,.05,f+.45,.1,.45,Gs),Op(o,f,.1,.06),o.mat(T.PAINT).hex("#e0dccc").box(f+.4,.3,0,f+.5,1.6,.08,Gs),o.reset()}if(!e.front&&r.chance(.4)&&e.len>2){let f=Xt(r.range(.4,e.len-.4),.3,e.len-.3);o.at(e.ax,0,e.az,e.yaw).mat(T.METAL).hex("#9a9c9a"),o.pipe(f,0,.04,f,Math.min(c-.4,9),.04,.016,4),o.box(f-.1,2.2,0,f+.1,2.45,.08,Gn),o.reset()}}}function sy(s,t,e,n){let{d:i,rng:r,old:a,b:o}=s,c=i.gm,h=t.y1,u=t.y0,f=(p,x,g,_,v,y)=>Ei(c,Te(r,v),e.ax+e.dx*p,x,e.az+e.dz*p,e.nx,e.nz,g,_,y);if(n){for(let p=0;p<e.len-.5;p+=4){let x=Math.min(4.2,e.len-p);f(p+x/2,.38,x,.75,"base",.35+.45*a)}if(s.mossy&&r.chance(.6)){let p=r.range(1.5,3.5);f(r.range(p/2,Math.max(p/2,e.len-p/2)),.3,p,.6,"moss",.7)}}let l=Math.floor(e.len/3*a*r.range(.4,1));for(let p=0;p<l;p++){let x=r.range(.8,2.4),g=Math.min(h-u,r.range(2.5,7));f(r.range(x/2,Math.max(x/2,e.len-x/2)),h-g/2-.05,x,g,"streak",.3+.4*a)}if(a>.4&&r.chance(a)){let p=r.range(1,2.5);f(r.range(p/2,Math.max(p/2,e.len-p/2)),r.range(u+1,Math.max(u+1.2,Math.min(h-1,12))),p,p,"stain",.3)}if(!n)return;let d=i.dm,m=o.lot.touch&&o.lot.touch[e.k];if(!e.front&&m&&a>.45&&e.len>2&&r.chance(.55)){let p=r.int(1,4),x=r.range(1,Math.max(1.01,e.len-1-p*.55));for(let g=0;g<p;g++){let _=x+g*r.range(.5,.62),v=Te(r,"poster");d.hex(r.chance(.4)?"#d8d4cc":"#ffffff"),Ei(d,v,e.ax+e.dx*_,r.range(1.35,1.6),e.az+e.dz*_,e.nx,e.nz,.52,.74,1,.014+g*.002)}}if(ry(s,t,e,m),a>.55&&r.chance(.35)&&e.len>1.5){d.white();let p=r.range(.5,1.2),x=r.range(p,Math.max(p,e.len-p));Ei(d,Te(r,r.chance(.25)?"brick":r.chance(.5)?"cpatch":"peel"),e.ax+e.dx*x,r.range(.6,2.6),e.az+e.dz*x,e.nx,e.nz,p,p*.8,1,.013)}if((o.type==="apartment"||o.type==="apaato")&&e.front&&r.chance(.6)){d.white();let p=r.range(.6,Math.max(.7,e.len-.6));Ei(d,Te(r,"notice"),e.ax+e.dx*p,1.5,e.az+e.dz*p,e.nx,e.nz,.36,.5,1,.015)}}function ry(s,t,e,n){let{d:i,b:r}=s,a=s.heat;if(a<.03||e.len<1.6||e.hidden>.5)return;let o=new Lt(r.seed^e.k.charCodeAt(0)*7717^Math.round(t.x0*3+t.z0*5)),c=i.dm,h=(p,x,g,_,v,y,b="#ffffff")=>{c.hex(b),Ei(c,Te(o,p),e.ax+e.dx*x,g,e.az+e.dz*x,e.nx,e.nz,_,v,1,y)},u=!e.front||r.type==="warehouse",f=u?a:a*.15,l=!e.M.meta.wins;if(u&&l&&e.len>6&&o.chance(Math.min(.5,f*.18))){let p=Math.min(e.len-1,o.range(5,9));h("mural",o.range(p/2+.4,e.len-p/2-.4),.3+p*.25+o.range(0,.6),p,p*.5,.018);return}let d=o.chance(f*.5)?o.int(1,3):0;for(let p=0;p<d;p++){let x=o.range(1,Math.min(3,e.len-.4));h("buff",o.range(x/2+.2,e.len-x/2-.2),o.range(.9,1.5),x,x*o.range(.4,.6),.013+p*5e-4)}if(o.chance(f*.35)&&e.len>4){let p=o.range(2.2,Math.min(4.5,e.len-1));h("graffiti",o.range(p/2+.3,e.len-p/2-.3),o.range(1,1.4),p,p*.375,.016)}let m=Math.min(8,Math.round(f*e.len/3*o.range(.3,1.2)));for(let p=0;p<m;p++){let x=o.range(.6,1.3);h("tag",o.range(x/2,Math.max(x/2+.01,e.len-x/2)),o.range(.6,2.4),x,x*.375,.017+p*4e-4)}if(n||u){let p=o.chance(.3+f*.5)?Math.round(f*3*o.next()):0;for(let x=0;x<p;x++)h("stickers",o.range(.3,e.len-.3),o.range(1.2,2),.22,.26,.019);if(o.chance(f*.3)){let x=o.int(2,6),g=o.range(.4,Math.max(.41,e.len-.4-x*.24));for(let _=0;_<x;_++)h("flyer",g+_*o.range(.2,.26),o.range(1.35,1.6),.2,.27,.02+_*5e-4)}}}function ay(s,t,e){if(s.type!=="urban"&&s.type!=="pocketpark")return;let n=new Lt(s.seed^967),i=Hn[s.dtype]||Hn.residential,r=s.sw,a=s.dtype==="neon"||s.dtype==="entertainment"||s.dtype==="mixed",o=[{k:"n",a0:s.x0,a1:s.x1,edge:s.z0,inward:1,ax:"x"},{k:"s",a0:s.x0,a1:s.x1,edge:s.z1,inward:-1,ax:"x"},{k:"w",a0:s.z0,a1:s.z1,edge:s.x0,inward:1,ax:"z"},{k:"e",a0:s.z0,a1:s.z1,edge:s.x1,inward:-1,ax:"z"}];for(let c of o){let h=r[c.k];if(!(h>.5))continue;let u=(_,v)=>c.ax==="x"?[_,c.edge+c.inward*v]:[c.edge+c.inward*v,_],f=c.ax==="x"?0:Math.PI/2,l=c.a1-c.a0,d=Ws+.006;for(let _=c.a0+n.range(4,10);_<c.a1-4;_+=n.range(10,22)){let[v,y]=u(_,n.range(.6,h-.4));t.dm.white(),rn(t.dm,Te(n,"hatch"),v,d,y,.42,.42,f,1,pe)}let m=Math.floor(l/(a?6:14));for(let _=0;_<m;_++){let[v,y]=u(c.a0+n.range(1,l-1),n.range(.3,h-.3)),b=n.chance(.5)?"gum":n.chance(.7)?"stain":"oil";rn(t.gm,Te(n,b),v,d+.001,y,n.range(1,2.4),n.range(1,2.4),n.next()*6,b==="gum"?.5:.25)}if(a||n.chance(.3)){let _=a?Math.floor(l/9):1;for(let v=0;v<_;v++){let[y,b]=u(c.a0+n.range(1,l-1),n.range(.2,h-.2));t.dm.white(),rn(t.dm,Te(n,"litter"),y,d+.002,b,.32,.32,n.next()*6,1,pe)}}if(i.trees>.1&&h>=3){let _=Ke(e,(s.x0+s.x1)/2,(s.z0+s.z1)/2)<ne.half+90;for(let v=c.a0+10;v<c.a1-6;v+=n.range(5,9)){let[y,b]=u(v,n.range(.6,Math.min(2.4,h-.3)));t.dm.white();let S=_&&n.chance(.6)?"petals":"leaves";rn(t.dm,Te(n,S),y,d+.003,b,n.range(1.2,2.2),n.range(1.2,2.2),n.next()*6,1,pe)}}if(n.chance(.5)){let[_,v]=u(c.a0+n.range(2,l-2),n.range(.5,h-.5));rn(t.gm,Te(n,"crack"),_,d+.001,v,1.6,1.6,n.next()*6,.45)}let p=Math.floor(l/(a?10:30));for(let _=0;_<p;_++){let[v,y]=u(c.a0+n.range(1,l-1),n.chance(.5)?n.range(.15,.5):n.range(h-.6,h-.15));t.dm.white(),rn(t.dm,Te(n,n.chance(.6)?"butts":n.chance(.5)?"cans":"paper"),v,d+.0025,y,n.range(.4,.6),n.range(.4,.6),n.next()*6,1,pe)}let x=Np[s.dtype]??.5,g=Math.floor(l/12*x);for(let _=0;_<g;_++){let v=n.chance(.5),[y,b]=u(c.a0+n.range(2,l-2),v?.12:h-.1);t.dm.white(),rn(t.dm,Te(n,"crackweed"),y,d+.0028,b,n.range(.8,1.6),.3,f,1,pe),n.chance(.4)&&rf(t,n,y,Ws,b,n.range(.5,.9))}if(n.chance(.08)){let[_,v]=u(c.a0+n.range(2,l-2),.45);t.dm.white(),rn(t.dm,Te(n,"chalk"),_,d+.002,v,.8,.4,f+(n.chance(.5)?0:Math.PI),1,pe)}}}function oy(s,t,e,n){let i=s.road;if(s.s0===void 0||s.s1-s.s0<4)return;let r=new Lt(i.id*7919^Math.round(s.s0*13)),a=t.mb,o=(p,x)=>i.axis==="x"?[p,i.c+x]:[i.c+x,p],c=i.axis==="x"?0:Math.PI/2,h=s.s1-s.s0,u=(p,x)=>p>=n.x0&&p<n.x1&&x>=n.z0&&x<n.z1,f=(p,x)=>Ke(e,p,x)<ne.half+1,l=.016;if(i.kind==="street"||i.kind==="arterial")for(let p of[-1,1]){let x=p*(i.w/2),g=p*(i.w/2-.32);a.reset().mat(T.CONCRETE,0,pe).hex("#c4c0b8"),i.axis==="x"?a.flat(s.s0,Math.min(i.c+x,i.c+g),s.s1,Math.max(i.c+x,i.c+g),.006,2):a.flat(Math.min(i.c+x,i.c+g),s.s0,Math.max(i.c+x,i.c+g),s.s1,.006,2);for(let _=s.s0+r.range(3,8);_<s.s1-2;_+=r.range(9,14)){let[v,y]=o(_,p*(i.w/2-.17));!u(v,y)||f(v,y)||(t.dm.white(),rn(t.dm,Te(r,"drain"),v,.012,y,.8,.28,c,1,pe))}}if(i.kind==="street"||i.kind==="arterial")for(let p=0;p<Math.floor(h/22);p++){let x=r.sign(),[g,_]=o(s.s0+r.range(1,h-1),x*(i.w/2-.2));!u(g,_)||f(g,_)||(t.dm.white(),rn(t.dm,Te(r,r.pick(["butts","cans","paper","leaves"])),g,.013,_,.5,.5,r.next()*6,1,pe))}if((i.kind==="lane"||i.kind==="alley")&&h>6){let p=i.kind==="alley"?[r.sign()]:r.chance(.6)?[-1,1]:[r.sign()];for(let g of p){let _=g*(i.w/2-.02),v=g*(i.w/2-.36),y=Math.min(_,v),b=Math.max(_,v);a.reset().mat(T.CONCRETE,0,pe).hex(r.pick(["#b8b4aa","#aaa69c","#c0bcb2"]));let S=.6;for(let M=s.s0+.3;M<s.s1-.3-S;M+=S){let[w,A]=o(M,y),[E,R]=o(M+S-.025,b);!u((w+E)/2,(A+R)/2)||f(w,A)||a.flat(Math.min(w,E),Math.min(A,R),Math.max(w,E),Math.max(A,R),.02,1)}for(let M=s.s0+r.range(2,6);M<s.s1-2;M+=r.range(6,12)){let[w,A]=o(M,g*(i.w/2-.19));!u(w,A)||f(w,A)||(t.dm.white(),rn(t.dm,Te(r,"drain"),w,.026,A,.62,.3,c,1,pe))}for(let M=0;M<Math.floor(h/9);M++){let[w,A]=o(s.s0+r.range(1,h-1),g*(i.w/2-.05));!u(w,A)||f(w,A)||(t.dm.white(),rn(t.dm,Te(r,"crackweed"),w,.027,A,r.range(.6,1.2),.24,c,1,pe))}}let x=Math.floor(h/(i.kind==="alley"?6:16));for(let g=0;g<x;g++){let[_,v]=o(s.s0+r.range(1,h-1),r.range(-i.w/2+.3,i.w/2-.3));!u(_,v)||f(_,v)||(t.dm.white(),rn(t.dm,Te(r,r.pick(["butts","paper","cans","litter"])),_,.014,v,.5,.5,r.next()*6,1,pe))}}if(i.kind==="alley")return;let d=i.kind==="lane"?22:28;for(let p=s.s0+r.range(4,d*.6);p<s.s1-4;p+=r.range(d*.7,d*1.3)){let x=i.kind==="arterial"?r.pick([-6.3,-2.8,2.8,6.3])*Math.min(1,i.w/20):r.range(-.8,.8),[g,_]=o(p,x);if(!u(g,_)||f(g,_))continue;let v=i.kind!=="lane"||r.chance(.4);t.dm.white(),rn(t.dm,Te(r,"manhole"),g,l,_,v?1.1:.8,v?1.1:.8,r.next()*6,1,pe)}let m=Math.max(1,Math.floor(h/18));for(let p=0;p<m;p++){let x=s.s0+r.range(2,h-2),[g,_]=o(x,r.range(-i.w/2+1,i.w/2-1));if(!u(g,_)||f(g,_))continue;let v=r.pick(["apatch","apatch","crack","oil","oil","puddle"]),y=v==="apatch"?r.range(1.5,4):r.range(1.2,2.6);rn(t.gm,Te(r,v),g,.004+p*2e-4,_,y,v==="apatch"?y*r.range(.5,1):y,v==="apatch"?c:r.next()*6,v==="apatch"?r.range(.3,.5):.4)}}function ly(s,t,e){if(s.wx<=0||s.wz<=0)return;let n=new Lt(s.id*131+7);if(!(Ke(e,s.x,s.z)<ne.half+2)){if(s.signal||s.roads.some(i=>i.kind!=="alley"&&i.kind!=="lane")){for(let i=0;i<2;i++)rn(t.gm,Te(n,"tire"),s.x+n.range(-s.wx/4,s.wx/4),.005,s.z+n.range(-s.wz/4,s.wz/4),Math.min(s.wx,9),2.2,n.next()*6,.4);rn(t.gm,Te(n,"oil"),s.x+n.range(-2,2),.0055,s.z+n.range(-2,2),2.5,2.5,n.next()*6,.3)}n.chance(.4)&&(t.dm.white(),rn(t.dm,Te(n,"manhole"),s.x+n.range(-1.5,1.5),.016,s.z+n.range(-1.5,1.5),1.1,1.1,n.next()*6,1,pe))}}var Qa="#141517",cy={sides:15};function Qi(s,t,e,n,i=.016,r=3){let a=Math.hypot(e.x-t.x,e.z-t.z,e.y-t.y),o=Xt(Math.ceil(a/1.8),3,14),c=[];for(let h=0;h<=o;h++){let u=h/o;c.push([t.x+(e.x-t.x)*u,t.y+(e.y-t.y)*u-n*4*u*(1-u),t.z+(e.z-t.z)*u])}return s.cable(c,i,r),c}function Up(s,t){let e=t*(s.length-1),n=Math.min(s.length-2,Math.floor(e)),i=e-n,r=s[n],a=s[n+1];return[r[0]+(a[0]-r[0])*i,r[1]+(a[1]-r[1])*i,r[2]+(a[2]-r[2])*i]}function of(s,t,e,n,i,r={}){let a=s.mb,o=n+Math.PI/2,c=r.h||i.range(9,10.2);a.at(t,0,e,o).mat(T.CONCRETE).hex(i.pick(["#bdbab2","#b4b2ac","#c4c0b6"])).cyl(0,0,0,.17,.12,c,8,1);for(let g=0;g<4;g++)a.mat(T.PAINT).hex(g%2?"#1a1a1a":"#f0c020").cyl(0,.3+g*.35,0,.176,.172,.35,8,0);a.mat(T.METAL).hex("#6a6c6e");for(let g=2.4,_=0;g<c-1.2;g+=.45,_++){let v=_%2?-1:1;a.box(v<0?-.34:.1,g,-.02,v<0?-.1:.34,g+.03,.02,cy)}a.mat(T.WHITE).hex("#e8e6dc").box(-.12,3,.16,.12,3.35,.175,{sides:4}),i.chance(.55)&&(a.mat(T.PAINT).hex("#1d4f9f").box(-.11,2.15,-.175,.11,2.75,-.16,{sides:1}),a.hex("#f0f0f0").box(-.08,2.5,-.177,.08,2.56,-.175,{sides:1}).box(-.08,2.3,-.177,.08,2.4,-.175,{sides:1}));let h=i.int(0,4);for(let g=0;g<h;g++){let _=i.range(0,Math.PI*2),v=i.range(1.2,2.1),y=i.range(.05,.1),b=i.range(.05,.14),S=Math.cos(_),M=Math.sin(_),w=.168;a.mat(T.PAINT).hex(i.pick(["#f2f2f2","#e83a3a","#2a2a2a","#f2c21a","#3a8ad8","#ff7ab0","#30b060"])),a.quad(S*w-M*y,v,M*w+S*y,S*w+M*y,v,M*w-S*y,S*w+M*y,v+b,M*w-S*y,S*w-M*y,v+b,M*w+S*y)}{let g=Math.cos(o),_=Math.sin(o);for(let v of[-1,1])s.spot(t+g*.165*v,2.35,e-_*.165*v,g*v,-_*v,.24,1,"pole")}let u=c-.6,f=c-1.5;a.mat(T.METAL).hex("#55585c"),a.cbox(0,u,0,1.8,.1,.1),a.cbox(0,f,0,1.4,.1,.1),a.beam(-.6,u,0,0,u-.6,0,.05,.05).beam(.6,u,0,0,u-.6,0,.05,.05);let l=[-.8,-.3,.3,.8],d=[-.55,0,.55];a.hex("#e8e8e0");for(let g of l)a.cyl(g,u+.1,0,.045,.035,.14,5,1);for(let g of d)a.cyl(g,f+.1,0,.04,.03,.12,5,1);let m=[i.range(5.6,6),i.range(6.2,6.6)];a.hex("#3a3c3e");for(let g of m)a.box(-.22,g-.05,-.05,.22,g+.05,.05);if(r.transformer){let g=i.chance(.5)?1:-1,_=i.range(5.8,6.6);a.mat(T.METAL).hex("#5a5e62").box(g>0?.1:-.95,_-.08,-.35,g>0?.95:-.1,_,.35);let v=i.chance(.4)?3:2;for(let b=0;b<v;b++){let S=v===3?(b-1)*.42:(b-.5)*.48,M=g*.52,w=i.range(.17,.22),A=i.range(.6,.85);a.mat(T.PAINT).hex("#9aa0a6").cyl(M,_,S,w,w,A,9,1),a.hex("#7f858a").cyl(M,_+A,S,w*1.05,w*.6,.08,9,1),a.hex("#e0e0d8").cyl(M,_+A+.06,S-.07,.03,.025,.14,5,1).cyl(M,_+A+.06,S+.07,.03,.025,.14,5,1)}a.mat(T.METAL).hex("#cfcfc8");for(let b of[-.45,.45])a.box(b-.04,f-.42,-.06,b+.04,f-.1,.06);a.reset().mat(T.WHITE).hex(Qa);let y=(b,S,M)=>({x:t+b*Math.cos(o)+M*Math.sin(o),y:S,z:e-b*Math.sin(o)+M*Math.cos(o)});for(let b of[-.45,.45])Qi(a,y(b,f-.1,0),y(g*.52,_+.9,b*.3),.15,.012)}if(i.chance(.18)){let g=m[0]-.45,_=i.range(.28,.4),v=[];for(let b=0;b<=12;b++){let S=b/12*Math.PI*2;v.push([.24,g+Math.sin(S)*_,Math.cos(S)*_*.9])}a.mat(T.WHITE).hex(Qa);let y=v.map(([b,S,M])=>[t+b*Math.cos(o)+M*Math.sin(o),S,e-b*Math.sin(o)+M*Math.cos(o)]);a.reset().cable(y,.022,4)}a.reset();let x=(g,_)=>({x:t+g*Math.cos(o),y:_,z:e-g*Math.sin(o)});return{x:t,z:e,H:c,hv:l.map(g=>x(g,u+.24)),lv:d.map(g=>x(g,f+.22)),tel:[x(.2,m[0]),x(-.2,m[1]),x(.22,m[1])]}}function kp(s,t,e,n){let i=s.mb.reset(),r=Math.hypot(e.x-t.x,e.z-t.z),a=r/26;i.mat(T.WHITE).hex(Qa);for(let c=0;c<4;c++)c===1&&n.chance(.5)||Qi(i,t.hv[c],e.hv[c],(.32+c*.03)*a+n.range(0,.05),.011);for(let c=0;c<3;c++)(c!==1||n.chance(.6))&&Qi(i,t.lv[c],e.lv[c],(.45+n.range(0,.1))*a,.014);let o=n.int(1,3);for(let c=0;c<o;c++){let h=t.tel[c],u=e.tel[c],f=n.range(.6,1.05)*a,l=Qi(i,h,u,f,n.range(.022,.034),4);if(n.chance(.35)&&Qi(i,{x:h.x,y:h.y-.07,z:h.z},{x:u.x,y:u.y-.07,z:u.z},f*1.04,.016,3),n.chance(.3)){let d=n.range(.15,.3),m=Up(l,d),p=Up(l,d+.45/Math.max(4,r));i.pipe(m[0],m[1]-.02,m[2],p[0],p[1]-.02,p[2],.07,6)}}i.reset()}function Bp(s,t,e,n,i=!0){let r=s.mb.reset().mat(T.WHITE).hex(Qa),a=Math.hypot(e.x-t.x,e.z-t.z);if(Qi(r,t,e,Xt(a*.035,.15,.6)+n.range(0,.15),.012),n.chance(.4)&&Qi(r,{x:t.x,y:t.y-.05,z:t.z},{x:e.x+e.tx*.12,y:e.y-.1,z:e.z+e.tz*.12},Xt(a*.04,.2,.7),.009),r.mat(T.METAL).hex("#4a4c4e").pipe(e.x-e.nx*.12,e.y,e.z-e.nz*.12,e.x,e.y,e.z,.02,4),i){let o=n.range(1.7,2.3),c=e.x-e.nx*.08,h=e.z-e.nz*.08;r.mat(T.WHITE).hex(Qa).cable([[e.x,e.y,e.z],[c,e.y-.25,h],[c,o+.3,h]],.013,3);let u=c-e.nx*.02,f=h-e.nz*.02;r.at(u,o-.1,f,Math.atan2(e.nx,e.nz)).mat(T.PAINT).hex("#d8d8d0").box(-.13,0,-.06,.13,.38,.06),r.mat(T.GLASS,0,0).hex("#7a8a90").box(-.08,.16,.06,.08,.3,.07,{sides:4}),r.reset()}}function to(s,t,e,n,i=6){let r=null,a=1/0;for(let o of s.lots){let c=o.b;if(!(!c||!c.shells.length))for(let h of c.shells){if(h.y1-h.y0<3.5||h.y0>1)continue;let u=t==="n"||t==="s"?h.x0:h.z0,f=t==="n"||t==="s"?h.x1:h.z1;if(f-u<1.6)continue;let l=Xt(e+n.range(-i,i),u+.6,f-.6),d=t==="n"?h.z0:t==="s"?h.z1:t==="w"?h.x0:h.x1,m=t==="n"?s.z0:t==="s"?s.z1:t==="w"?s.x0:s.x1,p=Math.abs(d-m);if(p>9)continue;let x=Math.abs(l-e)+p*.5;if(x<a){a=x;let g={n:[0,-1],s:[0,1],w:[-1,0],e:[1,0]}[t],_=Xt(n.range(4,6.4),2.6,h.y1-.6),v=.05,y=t==="n"||t==="s"?l:d+g[0]*v,b=t==="n"||t==="s"?d+g[1]*v:l;r={x:y,y:_,z:b,nx:g[0],nz:g[1],tx:g[1],tz:-g[0]}}}}return r}function eo(s,t,e){let n=s.chunkGrid.C;for(let i=-1;i<=1;i++)for(let r=-1;r<=1;r++){let a=s.chunkAt(t+r*n,e+i*n);if(a){for(let o of a.blocks)if(t>=o.x0&&t<=o.x1&&e>=o.z0&&e<=o.z1)return o}}return null}var pn=.14,lf=Ct("#eef4ff"),Ai={deck:5.6,half:1.2,sw:1.7,len:10.4};function Hp(s,t,e){let n=s.mb,i=s.sb,r=new Gt(t.x,t.z,t.axis==="x"?Math.PI/2:0),a=Ai.deck,o=Ai.half,c=Ai.sw,h=Ai.len,u=e.pick(["#3a7a8a","#2e6e5a","#4a6a9a","#8a9096","#5a7a4a","#6a5a8a"]),f=t.oA-c/2-.15,l=t.oB+c/2+.15,d=[{o:t.oA,dir:1},{o:t.oB,dir:-1}];r.use(n),n.mat(T.PAINT).hex(u).box(f,a-.55,-o,l,a-.05,o),n.mat(T.CONCRETE).hex("#a8a49c").box(f+.05,a-.05,-o+.05,l-.05,a,o-.05,{tile:2}),r.box(s,f,a-.55,-o,l,a,o);let m=(x,g,_)=>{g-x<.05||(n.mat(T.PAINT).hex(u).box(x,a,_-.04,g,a+1.1,_+.04),n.mat(T.METAL).hex("#c8ccce").box(x,a+1.1,_-.06,g,a+1.16,_+.06),r.box(s,x,a,_-.06,g,a+1.2,_+.06))};for(let x of[-1,1]){let g=d.find(v=>v.dir===x),_=x*(o-.04);m(f,g.o-c/2,_),m(g.o+c/2,l,_)}for(let x of[f+.04,l-.04])n.mat(T.PAINT).hex(u).box(x-.04,a,-o,x+.04,a+1.1,o),r.box(s,x-.06,a,-o,x+.06,a+1.2,o);for(let x of d){let g=x.dir*o,_=x.dir*(o+h),v=x.o-c/2,y=x.o+c/2;r.use(n).mat(T.CONCRETE).hex("#b4b0a8"),Lr(n,v,y,_,g,pn,a),n.mat(T.PAINT).hex(u).beam(x.o,pn-.3,_,x.o,a-.45,g,c,.3),r.ramp(s,v,Math.min(g,_),y,Math.max(g,_),pn,a,x.dir>0?"-z":"+z",1);for(let b of[v-.03,y+.03]){let S=pn,M=a,w=1.05;n.mat(T.PAINT).hex(u),n.quad(b,S,_,b,M,g,b,M+w,g,b,S+w,_),n.quad(b,M,g,b,S,_,b,S+w,_,b,M+w,g),n.mat(T.METAL).hex("#c8ccce").beam(b,S+w,_,b,M+w,g,.1,.05)}n.mat(T.PAINT).hex(u);for(let b of[v+.15,y-.15])n.box(b-.15,0,x.dir*.85-.15,b+.15,a-.5,x.dir*.85+.15),r.box(s,b-.15,0,x.dir*.85-.15,b+.15,a-.5,x.dir*.85+.15);r.use(n).mat(T.WHITE,2.4,0,.1).hex("#f4f8ff").box(x.o-.2,a+1.16,x.dir*o-.06,x.o+.2,a+1.22,x.dir*o+.06),r.light(s,x.o,a+1.1,x.dir*(o+.6),lf,1.2,6,.1,{pool:2.4,groundY:a+.02,halo:.3})}let p=St.hodo&&St.hodo[Math.floor(e.next()*St.hodo.length)];p&&(i.reset().mat(0,.25,0,.6).white(),i.sign(r.wx(0,o+.01),a-.5,r.wz(0,o+.01),2.4,.54,r.yaw,p,!1),i.sign(r.wx(0,-o-.01),a-.5,r.wz(0,-o-.01),2.4,.54,r.yaw+Math.PI,p,!1)),r.use(n).mat(T.WHITE,2.2,0,.1).hex("#f4f8ff");for(let x of[-(l-f)/4,(l-f)/4])n.box(x-.3,a-.58,-.08,x+.3,a-.55,.08),r.light(s,x,a-.7,0,lf,1.6,9,.1,{pool:3.2,halo:0});n.reset()}function Gp(s,t,e,n,i){let r=s.mb,a=s.sb,o=new Gt(t,e,n),c=-3.2,h=3.2,u=1.1,f=pn,l=2.55;o.use(r),r.mat(T.PAINT).hex("#0c0d10").flat(c+.15,-u+.15,h,u-.15,f+.012,1);let d=h-.05,m=.36;for(let x=0;x<11;x++){let g=Math.round(200*Math.pow(.8,x)),_="#"+[g,g,Math.round(g*.9)].map(v=>v.toString(16).padStart(2,"0")).join("");r.mat(T.WHITE,1.4*Math.pow(.78,x),0,.15).hex(_).flat(d-.05,-u+.2,d,u-.2,f+.014,1),d-=m,m*=.86}r.mat(T.CONCRETE).hex("#8a8680");for(let x of[-1,1]){r.box(c,f,x*u-.08,h,f+.95,x*u+.08),r.mat(T.WHITE_GLOSS,0,Qt).hex("#a8c4d0").box(c,f+.95,x*u-.03,h,l,x*u+.03),r.mat(T.METAL).hex("#5a6066");for(let g=c;g<=h+.01;g+=(h-c)/4)r.box(g-.04,f+.95,x*u-.05,g+.04,l,x*u+.05);r.mat(T.CONCRETE).hex("#8a8680")}r.box(c,f,-u,c+.16,f+.95,u),r.mat(T.WHITE_GLOSS,0,Qt).hex("#a8c4d0").box(c+.05,f+.95,-u,c+.11,l,u),r.mat(T.METAL).hex("#4a5056").box(c-.15,l,-u-.15,h+.4,l+.16,u+.15),r.mat(T.WHITE,2.2,ve,0).hex("#f4f8ff").box(c+.3,l-.03,-.12,h-.2,l,.12,{sides:0,top:!1,bottom:!0}),o.light(s,(c+h)/2,l-.2,0,lf,1.4,7,0,{always:!0,pool:2.6,groundY:f+.03,halo:0});let p=St.subway&&St.subway[0];if(p){a.reset().mat(0,1.4,ve,0).white();let x=Math.sin(n),g=Math.cos(n);a.sign(o.wx(h+.38,0),l+.16,o.wz(h+.38,0),1.6,.64,n+Math.PI/2,p,!1),a.sign(o.wx(.8,u+.16),l+.16,o.wz(.8,u+.16),1.6,.64,n,p,!1),a.sign(o.wx(.8,-u-.16),l+.16,o.wz(.8,-u-.16),1.6,.64,n+Math.PI,p,!1),o.use(r).mat(T.METAL).hex("#3a3e44"),r.box(h+.32,l+.16,-.8,h+.37,l+.8,.8),r.box(0,l+.16,u+.1,1.6,l+.8,u+.15).box(0,l+.16,-u-.15,1.6,l+.8,-u-.1)}r.reset(),o.box(s,c-.15,0,-u-.15,h+.4,l+.16,u+.15)}function cf(s,t,e,n,i,r){let a=s.mb,o=s.sb,c=St.tenant||St.vsign,h=c[Math.floor(i.next()*c.length)],u=.42,f=1.1,l=.26;a.at(t,0,e,n).mat(T.METAL).hex("#2a2a2c").box(-u/2-.03,pn,-l/2-.03,u/2+.03,pn+.12,l/2+.03),a.hex(i.pick(["#e8e8e4","#1a1a1a","#c82a2a"])).box(-u/2,pn+.12,-l/2,u/2,pn+.12+f,l/2,{sides:10}),a.reset(),o.at(t,0,e,n).mat(0,1.5,0,r).white(),o.sign(0,pn+.14,l/2+.003,u-.04,f-.04,0,h,!1),o.sign(0,pn+.14,-l/2-.003,u-.04,f-.04,Math.PI,h,!1),o.reset(),s.light(t+Math.sin(n)*.4,pn+.7,e+Math.cos(n)*.4,Ct("#fff0e0"),.6,3,r,{pool:1.1,halo:.25,haloI:.3}),s.box(t-.3,0,e-.3,t+.3,pn+1.25,e+.3)}var hy={office:.7,tower:.9,hotel:.6,dept:.8};function Wp(s,t,e){let n=hy[s.type];if(!n||!e.chance(n)||!s.shells.length)return;let i=null,r=0;for(let d of s.shells)if(d.y0<.5){let m=(d.x1-d.x0)*(d.z1-d.z0);m>r&&(r=m,i=d)}if(!i)return;let a=e.pick(["#ffd8a0","#ffe6c0","#dce8ff","#ffffff","#a8c8ff"]),o=Ct(a),c=Math.min(i.y1,e.range(7,16)),h=e.range(4.5,7),u={n:[i.x0,i.z0,i.x1,i.z0,0,-1],s:[i.x0,i.z1,i.x1,i.z1,0,1],w:[i.x0,i.z0,i.x0,i.z1,-1,0],e:[i.x1,i.z0,i.x1,i.z1,1,0]},f=[s.front];if(s.lot.touch)for(let d of"nswe")d!==s.front&&s.lot.touch[d]&&f.push(d);let l=t.mb;for(let d of f){let[m,p,x,g,_,v]=u[d],y=Math.hypot(x-m,g-p),b=i.rc?Math.max(...i.rc):0;for(let S=b+h/2;S<y-b-.5;S+=h){let M=S/y,w=m+(x-m)*M,A=p+(g-p)*M;l.reset().mat(T.METAL).hex("#2a2c2e").box(w+_*.15-.12,pn,A+v*.15-.12,w+_*.15+.12,pn+.1,A+v*.15+.12),l.mat(T.WHITE,2.4,0,.12).hex(a).box(w+_*.15-.08,pn+.1,A+v*.15-.08,w+_*.15+.08,pn+.11,A+v*.15+.08,{sides:0}),t.gb.wallPool(w,pn+c/2,A,_,v,1.4,c,o,.4,.12)}}l.reset()}var Rt=.14,Vp={office:[1.15,Ct("#eef4ff")],towers:[1.2,Ct("#eaf2ff")],upscale:[1,Ct("#fff2dc")],neon:[1.2,null],entertainment:[1.15,null],mixed:[1,null],residential:[.8,Ct("#ffe6c4")],oldtown:[.72,Ct("#ffd49a")],harbor:[.9,Ct("#ffb060")]},Xp={office:.25,towers:.3,neon:.25,mixed:.12,upscale:.2,entertainment:.15},no=1,fy={residential:1,mixed:1,oldtown:1,neon:1,entertainment:1,harbor:1},Xc=class{constructor(t,e,n,i,r){this.city=t,this.scene=e,this.collision=n,this.mat=Va(!1),this.matD=Va(!0),this.matD2=Va(!0,{doubleSide:!0}),this.signMat=F0(i,!1),this.signMatD=F0(i,!0),this.glowMat=O0(!0),this.glowMatS=O0(!1),this.matC=Va(!0,{close:!0}),this.grimeMat=r?Td(r):null,this.decalMat=r?Ed(r):null,this.close=new Map,this.closeRadius=120,this.near=new Map,this.queue=[],this.lights=[],this.signals=[],this.crossings=[],this.nearRadius=230,this.group=new en,e.add(this.group),this.inRiverBand=(a,o,c,h)=>h>560&&o<1040&&c>-1220,this.planFootbridges()}planFootbridges(){let t=this.city,e=[],n={office:.45,towers:.5,neon:.4,mixed:.3,entertainment:.3,upscale:.3,residential:.15,harbor:.1,oldtown:.05},i=(r,a)=>{for(let o of t.rail.pts)if(Math.abs(o[0]-r)<30&&Math.abs(o[1]-a)<30)return!0;return!1};for(let r of t.roads)if(!(r.kind!=="arterial"||!r.stops))for(let a=0;a<r.stops.length-1;a++){let o=r.stops[a].t,c=r.stops[a+1].t;if(c-o<70)continue;let h=(o+c)/2+(je(Math.round(r.c),Math.round(o),17)-.5)*(c-o-60)*.6,u=r.axis==="x"?h:r.c,f=r.axis==="x"?r.c:h;if(je(Math.round(r.c),Math.round(o),991)>(n[t.districtAt(u,f).type]??.2))continue;let l=r.w/2+1.5,d=eo(t,r.axis==="x"?u:u-l,r.axis==="x"?f-l:f),m=eo(t,r.axis==="x"?u:u+l,r.axis==="x"?f+l:f);if(!d||!m||d.type!=="urban"||m.type!=="urban")continue;let p=d.sw[r.axis==="x"?"s":"e"],x=m.sw[r.axis==="x"?"n":"w"];if(!(p>=3.4)||!(x>=3.4)||Ke(t,u,f)<ne.half+40||this.onBridgeXZ(u,f)||i(u,f)||t.stations.some(_=>Math.hypot(_.x-u,_.z-f)<90))continue;let g=r.w/2+.3+Ai.sw/2;e.push({x:u,z:f,axis:r.axis,a:h,c:r.c,rw:r.w,oA:-g,oB:g,seed:wr(Math.round(u),Math.round(f),7)})}t.footbridges=e}async buildStatic(t){let e=this.city,n=e.chunkGrid,i=4,r=Math.ceil(n.nx/i),a=Math.ceil(n.nz/i),o=0,c=r*a;for(let h of e.buildings)for(let u of h.cols)this.collision.addStatic(u);for(let h of e.blocks)this.collision.addStatic({t:0,x0:h.x0,y0:-5,z0:h.z0,x1:h.x1,y1:Rt,z1:h.z1,m:9});for(let h=0;h<a;h++)for(let u=0;u<r;u++){let f=new jn(65536),l=new jn(8192);for(let d=h*i;d<Math.min(n.nz,(h+1)*i);d++)for(let m=u*i;m<Math.min(n.nx,(u+1)*i);m++){let p=e.chunks[d*n.nx+m];this.chunkStatic(p,f,l)}this.addMesh(f,this.mat,!0,!0,this.group),this.addMesh(l,this.signMat,!1,!1,this.group,!0),o++,t&&t(o/c),o%3===0&&await new Promise(d=>setTimeout(d,0))}{let h=new jn(65536),u=new jn(4096),f=new Xa,l=new Ya(h,u,f,new Lt(99));for(let d of e.specials)Ep(d,l,e);if(Cp(e,l),this.riverStatic(h),this.outerCity(h),this.addMesh(h,this.mat,!0,!0,this.group),this.addMesh(u,this.signMat,!1,!1,this.group,!0),!f.empty){let d=new Se(f.toGeometry(),this.glowMatS);d.frustumCulled=!1,d.renderOrder=2,this.group.add(d)}for(let d of l.cols)this.collision.addStatic(d);this.staticLights=l.lights}}addMesh(t,e,n,i,r,a=!1){if(t.empty)return null;let o=new Se(t.toGeometry(),e);return o.castShadow=n,o.receiveShadow=i,o.matrixAutoUpdate=!1,o.updateMatrix(),a&&o.layers.enable(no),r.add(o),o}chunkStatic(t,e,n){let i=this.city,r=this.inRiverBand(t.x0,t.z0,t.x1,t.z1)?Rd:0;for(let a of t.edges)this.roadEdge(e,n,a,r);for(let a of t.nodes)this.roadNode(e,n,a,r);for(let a of t.bridges)this.bridgeStatic(e,a);for(let a of t.blocks)this.blockGround(e,a,r);for(let a of t.lots)a.b&&(xp(a.b,e),_p(a.b,n,e))}roadEdge(t,e,n,i){let r=n.road,a=n.a,o=n.b,c=r.kind==="alley",h=c?r.c%7>3?T.STONE_PATH:T.ASPHALT_LIGHT:T.ASPHALT,u=pe|i;t.reset().white().mat(h,0,u);let f,l;if(r.axis==="x"){if(f=Math.min(a.x,o.x)+(Math.min(a.x,o.x)===a.x?a.wx:o.wx)/2,l=Math.max(a.x,o.x)-(Math.max(a.x,o.x)===a.x?a.wx:o.wx)/2,l<=f)return;t.flat(f,r.c-r.w/2,l,r.c+r.w/2,0,8)}else{if(f=Math.min(a.z,o.z)+(Math.min(a.z,o.z)===a.z?a.wz:o.wz)/2,l=Math.max(a.z,o.z)-(Math.max(a.z,o.z)===a.z?a.wz:o.wz)/2,l<=f)return;t.flat(r.c-r.w/2,f,r.c+r.w/2,l,0,8)}n.s0=f,n.s1=l;let d=.012,m=(x,g,_,v,y)=>{t.hex(y),r.axis==="x"?t.flat(x,r.c+_,g,r.c+v,d,4):t.flat(r.c+_,x,r.c+v,g,d,4)},p=(x,g,_,v=5,y=5)=>{for(let b=f+2;b<l-2;b+=v+y)m(b,Math.min(b+v,l-2),x-g/2,x+g/2,_)};if(t.mat(T.WHITE,0,u),r.kind==="arterial"){t.mat(T.CONCRETE,0,u).hex("#b8b4ac");let x=f+6.5,g=l-6.5;g>x&&r.w>=20&&(r.axis==="x"?t.box(x,0,r.c-1,g,.2,r.c+1,{topLayer:T.GRASS}):t.box(r.c-1,0,x,r.c+1,.2,g,{topLayer:T.GRASS}),r.axis==="x"?this.collision.addStatic({t:0,x0:x,y0:0,z0:r.c-1,x1:g,y1:.2,z1:r.c+1,m:0}):this.collision.addStatic({t:0,x0:r.c-1,y0:0,z0:x,x1:r.c+1,y1:.2,z1:g,m:0})),t.mat(T.WHITE,0,u);let _=r.w/2;r.w>=20?(p(4.6,.15,"#e8e8e4"),p(-4.6,.15,"#e8e8e4"),p(8.1,.15,"#e8e8e4"),p(-8.1,.15,"#e8e8e4")):p(0,.15,"#e8e8e4"),m(f+1,l-1,_-.5,_-.35,"#e8e8e4"),m(f+1,l-1,-_+.35,-_+.5,"#e8e8e4")}else r.kind==="street"?(je(r.id,3)<.3?m(f+1,l-1,-.08,.08,"#e8c23a"):p(0,.15,"#e8e8e4"),m(f+1,l-1,r.w/2-.45,r.w/2-.3,"#e8e8e4"),m(f+1,l-1,-r.w/2+.3,-r.w/2+.45,"#e8e8e4")):r.kind==="lane"&&(je(r.id,9)<.25&&(m(f+1,l-1,r.w/2-1,r.w/2-.15,"#4a8a4a"),m(f+1,l-1,-r.w/2+.15,-r.w/2+1,"#4a8a4a")),m(f+1,l-1,r.w/2-1.05,r.w/2-.92,"#e8e8e4"),m(f+1,l-1,-r.w/2+.92,-r.w/2+1.05,"#e8e8e4"));for(let[x,g,_]of[[r.axis==="x"?a.x<o.x?a:o:a.z<o.z?a:o,1,f],[r.axis==="x"?a.x<o.x?o:a:a.z<o.z?o:a,-1,l]]){if(c)continue;if(x.signal||x.major&&r.kind!=="lane"){let y=_+g*1,b=_+g*5;t.mat(T.WHITE,0,u);for(let R=-r.w/2+.5;R<r.w/2-.4;R+=.9)m(Math.min(y,b),Math.max(y,b),R,R+.45,"#ececea");let S=_+g*6.5,M=r.axis==="x"?g===1?-1:1:g===1?1:-1,w=r.axis==="x"?(g===1?1:-1)*-1:(g===1?-1:1)*-1,A=w>0?.2:-r.w/2+.5,E=w>0?r.w/2-.5:-.2;m(Math.min(S,S+g*.45),Math.max(S,S+g*.45),A,E,"#ececea"),this.crossings.push({n:x,road:r,s:(y+b)/2,axis:r.axis})}else if(r.kind==="lane"&&x.roads.some(y=>y!==r&&(y.kind==="street"||y.kind==="arterial"||y.axis!==r.axis))){let y=_+g*1.5;t.mat(T.WHITE,0,u),m(Math.min(y,y+g*.4),Math.max(y,y+g*.4),-r.w/2+.3,r.w/2-.3,"#ececea");let b=hi.roadtext_\u6B62\u307E\u308C;if(b&&je(x.id,r.id)<.8){e.reset().white().mat(0,0,pe);let S=_+g*4.2,M=3.2,w=Math.min(1.4,r.w*.3);if(r.axis==="x"){let A=S-M/2,E=S+M/2;g===1?e.quad(E,d+.002,r.c-w/2,E,d+.002,r.c+w/2,A,d+.002,r.c+w/2,A,d+.002,r.c-w/2,b.u0,b.v0,b.u1,b.v1):e.quad(A,d+.002,r.c+w/2,A,d+.002,r.c-w/2,E,d+.002,r.c-w/2,E,d+.002,r.c+w/2,b.u0,b.v0,b.u1,b.v1)}else{let A=S-M/2,E=S+M/2;g===1?e.quad(r.c-w/2,d+.002,A,r.c+w/2,d+.002,A,r.c+w/2,d+.002,E,r.c-w/2,d+.002,E,b.u0,b.v0,b.u1,b.v1):e.quad(r.c+w/2,d+.002,E,r.c-w/2,d+.002,E,r.c-w/2,d+.002,A,r.c+w/2,d+.002,A,b.u0,b.v0,b.u1,b.v1)}}}}}roadNode(t,e,n,i){if(n.wx<=0||n.wz<=0)return;let r=pe|i;if(t.reset().white().mat(n.roads.every(a=>a.kind==="alley")?T.ASPHALT_LIGHT:T.ASPHALT,0,r),t.flat(n.x-n.wx/2,n.z-n.wz/2,n.x+n.wx/2,n.z+n.wz/2,0,8),n.scramble){t.mat(T.WHITE,0,r).hex("#ececea");let a=n.wx/2-1.5,o=n.wz/2-1.5;for(let c of[1,-1]){let h=Math.hypot(a*2,o*2),u=Math.atan2(o*2*c,a*2),f=Math.cos(u),l=Math.sin(u);for(let d=-2;d<=2;d+=.9){let m=-l*d,p=f*d,x=n.x-f*h/2+m,g=n.z-l*h/2+p,_=n.x+f*h/2+m,v=n.z+l*h/2+p,y=-l*.22,b=f*.22;t.quad(x-y,.013,g-b,_-y,.013,v-b,_+y,.013,v+b,x+y,.013,g+b)}}}}bridgeStatic(t,e){let n=e.road;t.reset().white().mat(T.ASPHALT,0,pe),e.axis==="x"?(t.flat(e.a0,n.z0,e.a1,n.z1,.004,8),t.mat(T.CONCRETE).hex("#a8a49c").box(e.a0,-1.4,n.z0-.6,e.a1,-.01,n.z1+.6,{top:!1,bottom:!0}),t.box(e.a0,0,n.z0-.6,e.a1,.9,n.z0),t.box(e.a0,0,n.z1,e.a1,.9,n.z1+.6),this.collision.addStatic({t:0,x0:e.a0,y0:0,z0:n.z0-.6,x1:e.a1,y1:.9,z1:n.z0,m:0}),this.collision.addStatic({t:0,x0:e.a0,y0:0,z0:n.z1,x1:e.a1,y1:.9,z1:n.z1+.6,m:0})):(t.flat(n.x0,e.a0,n.x1,e.a1,.004,8),t.mat(T.CONCRETE).hex("#a8a49c").box(n.x0-.6,-1.4,e.a0,n.x1+.6,-.01,e.a1,{top:!1,bottom:!0}),t.box(n.x0-.6,0,e.a0,n.x0,.9,e.a1),t.box(n.x1,0,e.a0,n.x1+.6,.9,e.a1),this.collision.addStatic({t:0,x0:n.x0-.6,y0:0,z0:e.a0,x1:n.x0,y1:.9,z1:e.a1,m:0}),this.collision.addStatic({t:0,x0:n.x1,y0:0,z0:e.a0,x1:n.x1+.6,y1:.9,z1:e.a1,m:0}))}blockGround(t,e,n){let i=pe|n,{x0:r,z0:a,x1:o,z1:c}=e,h=e.sw;t.reset().white();let u=e.dtype,f=this.city.stations.some(L=>Math.hypot(L.x-(r+o)/2,L.z-(a+c)/2)<160),l=T.CONCRETE_DARK;e.type==="park"?l=e.special==="asakusa"?T.STONE_PATH:T.GRASS:e.type==="temple"?l=T.GRAVEL:e.type==="pocketpark"?l=T.DIRT:f||u==="towers"||u==="upscale"||u==="office"?l=T.PLAZA:(u==="residential"||u==="oldtown")&&(l=T.GRAVEL);let d=u==="upscale"||f?T.SIDEWALK_RED:T.SIDEWALK,m=(L,N)=>L>.5&&N>.5?Xt(Math.min(L,N)*.85,1,3.2):0,p=[m(h.n,h.w),m(h.w,h.s),m(h.s,h.e),m(h.e,h.n)];e.rc=p;let x=5,g=Ji(r,a,o,c,p,x),_=fi(r,a,o,c,p,x,-.05),v=fi(r,a,o,c,p,x,-.2),y=r+Math.max(h.w,.2),b=a+Math.max(h.n,.2),S=o-Math.max(h.e,.2),M=c-Math.max(h.s,.2),w=[[y,b],[y,M],[S,M],[S,b]],A=[];for(let L=0;L<4;L++){let N=p[L]>.01?x+1:1;for(let P=0;P<N;P++)A.push({x:w[L][0],z:w[L][1]})}t.mat(d,0,i).white().outlineRing(v,A,Rt,3),t.mat(T.CONCRETE,0,i).hex("#c4c0b8").outlineRing(_,v,Rt,2),t.hex("#b8b4ac").outlineSlope(g,_,Rt-.04,Rt),t.mat(T.CONCRETE,0,n).hex("#a8a49c").outlineWalls(g,0,Rt-.04,2),t.mat(l,0,l===T.GRASS||l===T.DIRT?n:i).white(),t.flat(y,b,S,M,Rt,4),t.mat(T.ASPHALT,0,i).white();let E=[[r,a],[r,c],[o,c],[o,a]],R=0;for(let L=0;L<4;L++){if(!(p[L]>.01)){R++;continue}let N=g.slice(R,R+x+1);R+=x+1;let[P,U]=E[L];t.grow(N.length+1,N.length*3);let G=t.vert(P,.002,U,0,1,0,P/8,-U/8);for(let O of N)t.vert(O.x,.002,O.z,0,1,0,O.x/8,-O.z/8);for(let O=0;O<N.length-1;O++){let W=N[O].x-P,V=N[O].z-U,$=N[O+1].x-P,J=N[O+1].z-U;V*$-W*J>0?t.tri(G,G+1+O,G+2+O):t.tri(G,G+2+O,G+1+O)}}t.white()}riverStatic(t){let n=this.city.river.pts,i=ne.half,r=(a,o)=>{let c=n[Math.max(0,a-1)],h=n[Math.min(n.length-1,a+1)],u=h[0]-c[0],f=h[1]-c[1],l=Math.hypot(u,f)||1;return[n[a][0]-f/l*o,n[a][1]+u/l*o]};t.reset().white();for(let a=0;a<n.length-1;a++){let o=r(a,i),c=r(a+1,i),h=r(a,-i),u=r(a+1,-i);t.mat(T.CONCRETE_DARK).hex("#a29e96"),t.quad(c[0],Rt,c[1],o[0],Rt,o[1],o[0],ne.bed,o[1],c[0],ne.bed,c[1],0,1,1,0),t.quad(h[0],Rt,h[1],u[0],Rt,u[1],u[0],ne.bed,u[1],h[0],ne.bed,h[1],0,1,1,0),t.mat(T.DIRT).hex("#5a5048"),t.quad(h[0],ne.bed,h[1],u[0],ne.bed,u[1],c[0],ne.bed,c[1],o[0],ne.bed,o[1],0,0,1,1);let f=r(a,i+.5),l=r(a+1,i+.5),d=r(a,-i-.5),m=r(a+1,-i-.5);t.mat(T.CONCRETE).hex("#c8c4bc"),t.quad(o[0],Rt+.01,o[1],c[0],Rt+.01,c[1],l[0],Rt+.01,l[1],f[0],Rt+.01,f[1],0,0,1,1),t.quad(d[0],Rt+.01,d[1],m[0],Rt+.01,m[1],u[0],Rt+.01,u[1],h[0],Rt+.01,h[1],0,0,1,1)}t.mat(T.CONCRETE_DARK).hex("#9a968e").wall(le.coastX,1210,le.coastX,-1210,-4,Rt,0,-1,600,1),t.mat(T.CONCRETE).hex("#c0bcb4").flat(le.coastX-.6,-1210,le.coastX,1210,Rt+.02,4)}outerCity(t){let e=new Lt(31337);t.reset();let n=[T.F_TILE_WHITE,T.F_TILE_BEIGE,T.F_TILE_GREY,T.F_OFFICE_PUNCH,T.F_APT_BALCONY,T.F_GLASS_BLUE,T.F_TILE_BROWN,T.F_OFFICE_RIBBON,T.F_APT_PLAIN],i=(a,o,c,h)=>{t.white().mat(T.ASPHALT,0,pe).flat(a,o,c,h,-.01,8)},r=(a,o,c,h)=>{i(a,o,c,h);let u=46;for(let f=a;f<c-u/2;f+=u)for(let l=o;l<h-u/2;l+=u){let d=Math.max(Math.max(-1200-f,f-1e3,0),Math.max(-1200-l,l-1200,0)),m=e.int(2,4);for(let p=0;p<m;p++){let x=e.range(12,22),g=e.range(12,22),_=f+4+e.range(0,u-x-8),v=l+4+e.range(0,u-g-8),y=e.chance(.08)?e.range(60,160):e.range(8,40)*(1+Math.max(0,1-d/2500)),b=e.pick(n);t.hex(e.pick(["#ffffff","#f0ece4","#e4e8ec","#f4ece0"])),t.mat(b,0,0,e.range(.3,1));let S=Math.max(1,Math.round(x/3.4)),M=y/3.4;t.wall(_+x,v,_,v,0,y,0,0,S/4,M/4),t.wall(_+x,v+g,_+x,v,0,y,0,0,S/4,M/4),t.wall(_,v+g,_+x,v+g,0,y,0,0,S/4,M/4),t.wall(_,v,_,v+g,0,y,0,0,S/4,M/4),t.mat(T.ROOF_CONCRETE).white().flat(_,v,_+x,v+g,y,6),y>70&&(this.outerAviation=this.outerAviation||[],this.outerAviation.push([_+x/2,y+2,v+g/2]))}}};r(-3e3,-3e3,-1215,3e3),r(-1215,-3e3,1e3,-1215),r(-1215,1215,1e3,3e3),r(2600,-2400,3400,2400)}update(t,e,n=6){let i=this.city,r=i.chunkGrid,a=this.nearRadius,o=new Set,c=Xt(Math.floor((t-a-r.x0)/r.C),0,r.nx-1),h=Xt(Math.floor((t+a-r.x0)/r.C),0,r.nx-1),u=Xt(Math.floor((e-a-r.z0)/r.C),0,r.nz-1),f=Xt(Math.floor((e+a-r.z0)/r.C),0,r.nz-1),l=[];for(let x=u;x<=f;x++)for(let g=c;g<=h;g++){let _=i.chunks[x*r.nx+g],v=Math.max(_.x0,Math.min(t,_.x1)),y=Math.max(_.z0,Math.min(e,_.z1)),b=Math.hypot(v-t,y-e);b<a&&(o.add(_.id),this.near.has(_.id)||l.push([b,_]))}for(let[x,g]of this.near){if(o.has(x))continue;let _=i.chunks[x],v=Math.max(_.x0,Math.min(t,_.x1)),y=Math.max(_.z0,Math.min(e,_.z1));Math.hypot(v-t,y-e)>a+40&&this.unload(x,g)}l.sort((x,g)=>x[0]-g[0]);let d=performance.now(),m=0;for(let[,x]of l){if(m>0&&performance.now()-d>n)break;this.load(x),m++}let p=l.length-m;return p===0&&this.grimeMat&&(p+=this.updateClose(t,e,Math.max(0,n-(performance.now()-d)),m===0)),p}updateClose(t,e,n,i){let r=this.city,a=r.chunkGrid,o=this.closeRadius,c=Xt(Math.floor((t-o-a.x0)/a.C),0,a.nx-1),h=Xt(Math.floor((t+o-a.x0)/a.C),0,a.nx-1),u=Xt(Math.floor((e-o-a.z0)/a.C),0,a.nz-1),f=Xt(Math.floor((e+o-a.z0)/a.C),0,a.nz-1),l=x=>Math.hypot(Math.max(x.x0,Math.min(t,x.x1))-t,Math.max(x.z0,Math.min(e,x.z1))-e);for(let[x,g]of this.close)l(r.chunks[x])>o+30&&this.unloadClose(x,g);let d=[];for(let x=u;x<=f;x++)for(let g=c;g<=h;g++){let _=r.chunks[x*a.nx+g];if(this.close.has(_.id))continue;let v=l(_);v<o&&d.push([v,_])}if(!d.length)return 0;d.sort((x,g)=>x[0]-g[0]);let m=performance.now(),p=0;for(let[,x]of d){if((p>0||!i)&&performance.now()-m>n)break;this.loadClose(x),p++}return d.length-p}loadClose(t){let e={mb:new jn(16384),gm:new jn(4096),dm:new jn(2048)};Dp(t,e,this.city);let n=new en,i=[],r=this.addMesh(e.mb,this.matC,!0,!1,n);r&&i.push(r);let a=this.addMesh(e.gm,this.grimeMat,!1,!1,n);a&&(a.renderOrder=1,i.push(a));let o=this.addMesh(e.dm,this.decalMat,!1,!0,n);o&&i.push(o),this.group.add(n),this.close.set(t.id,{group:n,meshes:i})}unloadClose(t,e){this.group.remove(e.group);for(let n of e.meshes)n.geometry.dispose();this.close.delete(t)}loadAround(t,e){for(;this.update(t,e,1e9)>0;);}load(t){let e=new jn(16384),n=new jn(2048),i=new Xa,r=new Lt(t.id*7919+13),a=new Ya(e,n,i,r);a.signals=[],a.chunk=t,t.spots=a.spots;let o=this.city;for(let m of t.lots)m.b&&vp(m.b,a);a.rng=r;for(let m of t.blocks)this.blockDetail(m,a);for(let m of t.nodes)this.nodeDetail(m,a);for(let m of t.bridges)this.bridgeDetail(m,a);for(let m of o.footbridges)m.x>=t.x0&&m.x<t.x1&&m.z>=t.z0&&m.z<t.z1&&Hp(a,m,new Lt(m.seed));for(let m of t.lots)m.b&&Wp(m.b,a,new Lt(m.b.seed^2846));this.inRiverBand(t.x0,t.z0,t.x1,t.z1)&&this.riverDetail(t,a);for(let m of o.specials);let c=new en,h=[],u=this.addMesh(e,this.matD,!0,!0,c);u&&h.push(u);let f=this.addMesh(n,this.signMatD,!1,!1,c,!0);if(f&&h.push(f),!i.empty){let m=new Se(i.toGeometry(),this.glowMat);m.renderOrder=2,m.layers.enable(no),c.add(m),h.push(m)}this.group.add(c);let l=this.collision.addChunk(t.id,a.cols),d={group:c,meshes:h,lights:a.lights,signals:a.signals,handle:l};this.near.set(t.id,d),this.dirtyLights=!0}unload(t,e){this.group.remove(e.group);for(let n of e.meshes)n.geometry.dispose();this.collision.removeChunk(t),this.near.delete(t),this.dirtyLights=!0}activeLights(){if(this.dirtyLights){this.lights=[],this.signals=[];for(let t of this.near.values()){for(let e of t.lights)this.lights.push(e);for(let e of t.signals)this.signals.push(e)}if(this.staticLights)for(let t of this.staticLights)this.lights.push(t);this.dirtyLights=!1,this.lightsVersion=(this.lightsVersion||0)+1}return this.lights}blockDetail(t,e){let n=this.city,i=new Lt(t.seed);e.rng=i;let r=Hn[t.dtype]||Hn.residential;if(t.type==="pocketpark")return this.pocketPark(t,e,i);if(t.type!=="urban")return;let a=[{k:"n",ax:"x",a0:t.x0,a1:t.x1,edge:t.z0,inward:1},{k:"s",ax:"x",a0:t.x0,a1:t.x1,edge:t.z1,inward:-1},{k:"w",ax:"z",a0:t.z0,a1:t.z1,edge:t.x0,inward:1},{k:"e",ax:"z",a0:t.z0,a1:t.z1,edge:t.x1,inward:-1}],o=r.lamps,c=Vp[t.dtype]||Vp.mixed;e.lampMul=c[0]*(.85+.3*je(Math.round(t.x0),Math.round(t.z0),5)),e.lampTint=c[1];let h=[],u=(l,d,m=.6)=>h.push(l,d,m),f=(l,d,m=.6)=>{for(let p=0;p<h.length;p+=3)if(Math.hypot(h[p]-l,h[p+1]-d)<m+h[p+2])return!1;return!0};for(let l of n.footbridges)if(!(l.x<t.x0-25||l.x>t.x1+25||l.z<t.z0-25||l.z>t.z1+25))for(let d of[l.oA,l.oB])for(let m=-Ai.len-Ai.half-.5;m<=Ai.len+Ai.half+.5;m+=1){let p=-d,x=l.axis==="x"?l.a+m:l.c+d,g=l.axis==="x"?l.c+p:l.a+m;u(x,g,1.1)}if(t.passages)for(let l of t.passages)this.passageDetail(t,l,e);for(let l of a){let d=t.edges[l.k],m=t.sw[l.k],p=l.a1-l.a0,x=(v,y)=>l.ax==="x"?[v,l.edge+l.inward*y]:[l.edge+l.inward*y,v],g=l.k==="n"?Math.PI:l.k==="s"?0:l.k==="w"?-Math.PI/2:Math.PI/2,_=()=>i.range(.02,.35);if(d.kind==="arterial"||d.kind==="street"&&m>0){let v=d.kind==="arterial"?26:24,y=.7;for(let b=l.a0+8+i.range(0,6);b<l.a1-6;b+=v){let[S,M]=x(b,y);Ke(n,S,M)<ne.half+2||!f(S,M,.4)||(Dn(e,S,M,g,o==="pole"||o==="lantern"?"modern":o,_()),u(S,M,.5),e.box(S-.15,0,M-.15,S+.15,6,M+.15))}if(r.trees>.1&&m>=3){let b=t.dtype==="upscale"?"zelkova":i.chance(.25)?"ginkgo":i.chance(.3)?"cherry":"zelkova";for(let S=l.a0+14;S<l.a1-8;S+=i.range(9,13)){if(!i.chance(r.trees))continue;let[M,w]=x(S,Math.min(1.4,m*.35));Ke(n,M,w)<ne.half+2||!f(M,w,.8)||(e.mb.reset().mat(T.CONCRETE).hex("#8a8680").box(M-.7,Rt,w-.7,M+.7,Rt+.12,w+.7),dn(e,M,w,b,i.range(.85,1.1),Rt),u(M,w,.9))}}if(d.kind==="arterial"&&m>=4){for(let b=l.a0+12;b<l.a1-12;b+=40){let S=Math.min(b+i.range(14,26),l.a1-12);if(i.chance(.5))continue;let[M,w]=x(b,.25),[A,E]=x(S,.25);if(Ke(n,(M+A)/2,(w+E)/2)<ne.half+4)continue;let R=!0;for(let L=0;L<=1.001&&R;L+=.1)R=f(M+(A-M)*L,w+(E-w)*L,.15);R&&(Pd(e.mb,M,w,A,E),e.seg(M,w,A,E,0,.9,.08))}if(i.chance(.25)){let b=l.a0+p*i.range(.3,.7),[S,M]=x(b,m*.55),[w,A]=x(b-2,m*.55),[E,R]=x(b+2.6,m*.55);f(S,M,1.1)&&f(w,A,1.1)&&f(E,R,.8)&&(Nd(e,S,M,g+Math.PI),u(S,M,1.2),u(w,A,1.1),u(E,R,.8))}if(i.chance(.15)){let[b,S]=x(l.a0+p*i.range(.2,.8),m-.8);f(b,S,.6)&&(Ld(e,b,S,g),u(b,S,.6))}if(i.chance(.2)){let[b,S]=x(l.a0+p*i.range(.2,.8),m-.6);f(b,S,.4)&&(zd(e.mb,b,S,g),u(b,S,.4))}}for(let b of[l.a0+3,l.a1-3])if(!i.chance(.5))for(let S=0;S<3;S++){let[M,w]=x(b+(b<l.a0+5?S:-S)*1.2,.35);f(M,w,.2)&&(Tc(e.mb,M,w),u(M,w,.3))}if((t.dtype==="neon"||t.dtype==="mixed")&&m>=3&&i.chance(.4)){let b=l.a0+p*i.range(.2,.6);for(let S=0;S<i.int(3,9);S++){let[M,w]=x(b+S*.65,m-.9);f(M,w,.35)&&(wi(e.mb,M,w,g+Math.PI/2+i.range(-.15,.15),i.pick(["#c0c4c8","#2a2a2a","#c83030","#3050a0","#e8e8e0","#e8c020"])),u(M,w,.5))}}if(d.kind==="street"&&fy[t.dtype]&&je(Math.round(l.edge),78)<.5==(l.k==="n"||l.k==="w")){let b=new Lt(t.seed^23521^l.k.charCodeAt(0)*131),S=[],M=l.ax==="x"?0:Math.PI/2;for(let w=l.a0+5+b.range(0,6);w<l.a1-4;w+=b.range(24,32)){let[A,E]=x(w,.3);if(!f(A,E,.7)&&(w+=2.5,[A,E]=x(w,.3),!f(A,E,.7))||Ke(n,A,E)<ne.half+2||this.onBridgeXZ(A,E))continue;let R=of(e,A,E,M,b,{transformer:b.chance(.25)});R.a=w,S.push(R),u(A,E,.5),e.box(A-.2,0,E-.2,A+.2,9,E+.2)}this.poleLine(t,l,d,S,x,e,b)}}else if(d.kind==="lane"||d.kind==="street"&&m===0){let v=je(Math.round(l.edge),77)<.5;if((l.k==="n"||l.k==="w")===v){let y=new Lt(t.seed^51841^l.k.charCodeAt(0)*131),b=[];for(let S=l.a0+4+i.range(0,4);S<l.a1-3;S+=i.range(22,30)){let[M,w]=x(S,.35);if(Ke(n,M,w)<ne.half+1.5)continue;let A=l.ax==="x"?0:Math.PI/2,E=of(e,M,w,A,y,{transformer:i.chance(.3)});E.a=S,b.push(E),u(M,w,.5),e.box(M-.2,0,w-.2,M+.2,9,w+.2),t.dtype==="oldtown"&&i.chance(.5)?Fn(e,M+(l.ax==="z"?l.inward*.3:0),3.2,w+(l.ax==="x"?l.inward*.3:0),_(),.9):Dn(e,M,w,g,"pole",_())}this.poleLine(t,l,d,b,x,e,y)}if((l.k==="n"||l.k==="w")&&t.dtype!=="towers"&&t.dtype!=="upscale"&&this.acrossCables(t,l,d,x,e,1+Math.floor(p/30)),t.dtype==="oldtown"&&o==="lantern"&&i.chance(.6))for(let y=l.a0+10;y<l.a1-6;y+=18){let[b,S]=x(y,.4);Dn(e,b,S,g,"lantern",_())}}else if(d.kind==="alley"){if((t.dtype==="entertainment"||t.dtype==="neon"||t.dtype==="oldtown")&&(l.k==="n"||l.k==="w")){for(let M=l.a0+3;M<l.a1-2;M+=2.2){let[w,A]=x(M,-d.w/2);Fn(e,w,3.4+Math.sin(M*.7)*.15,A,_()*.6,.75)}let[v,y]=x(l.a0+2,-d.w/2),[b,S]=x(l.a1-2,-d.w/2);Ir(e.mb,{x:v,y:4.1,z:y},{x:b,y:4.1,z:S},.3,.02)}if((l.k==="n"||l.k==="w")&&this.acrossCables(t,l,d,x,e,t.dtype==="towers"||t.dtype==="upscale"?0:2+Math.floor(p/14)),t.dtype==="entertainment"||t.dtype==="neon"||t.dtype==="oldtown"){let v=new Lt(t.seed^22441^l.k.charCodeAt(0)),y=l.ax==="x"?Math.PI/2:0;for(let b=l.a0+v.range(3,7);b<l.a1-3;b+=v.range(6,12)){if(!v.chance(t.dtype==="oldtown"?.35:.6))continue;let[S,M]=x(b,-.32);!f(S,M,.4)||Ke(n,S,M)<ne.half+2||(cf(e,S,M,y+(v.chance(.5)?0:Math.PI)+v.range(-.3,.3),v,v.range(.02,.3)),u(S,M,.5))}}}if(i.chance(t.dtype==="residential"?.45:.3)&&p>14){let v=l.a0+i.range(5,p-5),y=m+.85,[b,S]=x(v,y);if(Ke(n,b,S)>ne.half+3&&!this.blockedByBuilding(b,S,t)&&(vs(e,b,S,g,i.int(1,3)),u(b,S,1.6),i.chance(.6))){let[M,w]=x(v+(i.chance(.5)?2:-2),y-.3);Ec(e.mb,M,w,g)}}this.streetFurniture(t,l,d,m,p,x,g,e,u,f)}}passageDetail(t,e,n){let i=new Lt(e.seed),r=Gt.forRect(e,e.front),a=n.mb,o=r.W,c=Math.min(r.D,26),h=t.dtype==="entertainment"||t.dtype==="neon"||t.dtype==="oldtown";if(h&&i.chance(.75)){let m=St.hsign[Math.floor(i.next()*St.hsign.length)],p=Math.min(o+.6,3.2),x=p/m.aspect;r.use(a).mat(T.METAL).hex("#2a2a2e").box(-.3,3.4,-.1,o+.3,3.5,.05),r.use(n.sb).mat(0,2.2,0,i.range(.02,.2)).white().sign(o/2,3.5,.06,p,Math.min(.9,x),0,m,!1),n.sb.reset(),r.light(n,o/2,3.4,.8,Ct(i.pick(["#ffb070","#ff8ab0","#fff0d0"])),1.6,7,.1,{pool:2.6,halo:.3,poolI:.5})}let u=h||i.chance(.4),f=i.range(3,3.6),l=i.range(.3,.7)*o;if(u){Ir(a,{x:r.wx(l,-.5),y:f+.2,z:r.wz(l,-.5)},{x:r.wx(l,-c+1),y:f+.2,z:r.wz(l,-c+1)},.25,.015);let m=t.dtype==="entertainment"||t.dtype==="oldtown";for(let p=-1.2;p>-c+1;p-=i.range(2.2,3.4))m?Fn(n,r.wx(l,p),f-.15,r.wz(l,p),i.range(0,.25),.7):(r.use(a).mat(T.WHITE,3,0,i.range(0,.3)).hex("#ffe2b0").box(l-.06,f-.1,p-.06,l+.06,f+.02,p+.06),a.reset()),(Math.abs(p+1.2)<.01||i.chance(.35))&&r.light(n,l,f-.3,p,Ct(m?"#ff9a5a":"#ffd8a0"),1.1,5.5,.1,{pool:2.2,halo:m?0:.25,poolI:.45})}let d=i.int(2,6);for(let m=0;m<d;m++){let x=i.chance(.5)?.35:o-.35,g=-i.range(1.5,c-1),_=i.next();if(_<.3)Pr(a,r.wx(x,g),r.wz(x,g),i.range(.7,1.1),i);else if(_<.55){r.use(a).mat(T.PAINT).hex(i.pick(["#d8262e","#f2c21a","#1d5fbf","#2aa060"]));let v=i.int(1,4);for(let y=0;y<v;y++)a.box(x-.22,y*.3,g-.18,x+.22,y*.3+.28,g+.18);a.reset()}else _<.7&&o>2.2?wi(a,r.wx(x,g),r.wz(x,g),r.yaw+Math.PI/2+i.range(-.1,.1),i.pick(["#c0c4c8","#2a2a2a","#c83030"])):_<.85?(r.use(a).mat(T.PAINT).hex(i.pick(["#2a5ab8","#3a7a3a","#c8c8c0"])).cyl(x,0,g,.25,.22,.7,8,1),a.reset()):(r.use(a).mat(T.PAINT).hex("#b08a5a").box(x-.3,0,g-.25,x+.3,i.range(.3,.6),g+.25),a.reset())}if(h&&i.chance(.6)){let m=St.vsign[Math.floor(i.next()*St.vsign.length)];r.use(n.sb).mat(0,2.2,0,.1).white().sign(o-.35,.1,-.4,.32,1.2,0,m,!0,!1),n.sb.reset()}}poleLine(t,e,n,i,r,a,o){for(let l=0;l<i.length-1;l++)kp(a,i[l],i[l+1],o);let c={n:"s",s:"n",w:"e",e:"w"}[e.k],[h,u]=r((e.a0+e.a1)/2,-n.w-2),f=eo(this.city,h,u);for(let l of i){let d=o.int(0,3);for(let m=0;m<d;m++){let x=f&&f.type==="urban"&&o.chance(.45)?to(f,c,l.a,o,7):to(t,e.k,l.a,o,7);if(!x)continue;let g=o.chance(.5)?l.lv[o.int(0,2)]:l.tel[o.int(0,2)],_=Math.hypot(x.x-g.x,x.z-g.z);_<1.5||_>18||x.y>g.y+.5||Bp(a,g,x,o,o.chance(.6))}}}acrossCables(t,e,n,i,r,a){if(a<=0)return;let o=new Lt(t.seed^44037^e.k.charCodeAt(0)*7),c={n:"s",s:"n",w:"e",e:"w"}[e.k],[h,u]=i((e.a0+e.a1)/2,-n.w-2),f=eo(this.city,h,u);if(!f||f.type!=="urban")return;let l=r.mb;for(let d=0;d<a;d++){if(!o.chance(.7))continue;let m=e.a0+o.range(3,e.a1-e.a0-3),p=to(t,e.k,m,o,2),x=to(f,c,m+o.range(-4,4),o,2);if(!p||!x)continue;let g=Math.hypot(x.x-p.x,x.z-p.z);if(g<2||g>22)continue;let _=o.int(1,3);for(let v=0;v<_;v++)l.reset().mat(T.WHITE).hex("#141517"),Qi(l,{x:p.x+p.tx*v*.15,y:p.y-v*.12,z:p.z+p.tz*v*.15},{x:x.x+x.tx*v*.15,y:x.y-v*.1,z:x.z+x.tz*v*.15},o.range(.2,.55)+g*.02,o.range(.01,.018));l.mat(T.METAL).hex("#4a4c4e").pipe(p.x-p.nx*.1,p.y,p.z-p.nz*.1,p.x,p.y,p.z,.02,4).pipe(x.x-x.nx*.1,x.y,x.z-x.nz*.1,x.x,x.y,x.z,.02,4)}l.reset()}streetFurniture(t,e,n,i,r,a,o,c,h,u){let f=this.city,l=new Lt(t.seed^e.k.charCodeAt(0)*977+31),d=(S,M,w)=>u(S,M,w)&&Ke(f,S,M)>ne.half+2.5&&!this.onBridgeXZ(S,M),m=e.ax==="x"?0:Math.PI/2,p=e.ax==="x"?e.k==="n"?-Math.PI/2:Math.PI/2:e.k==="w"?0:Math.PI,x=(t.x0+t.x1)/2,g=(t.z0+t.z1)/2,_=f.stations.some(S=>Math.hypot(S.x-x,S.z-g)<220),v=t.dtype,y=v==="residential"||v==="oldtown"||v==="mixed",b=n.kind==="lane"||n.kind==="alley";if(i>=2){if(l.chance(.4)){let S=l.chance(.5)?e.a0+l.range(6,10):e.a1-l.range(6,10),[M,w]=a(S,.55);d(M,w,.8)&&(Od(c,M,w,o),h(M,w,.8))}if(i>=3&&r>20&&l.chance(.3)){let[S,M]=a(e.a0+l.range(8,r-8),i-.45);d(S,M,1)&&(Ud(c,S,M,o,l),h(S,M,1))}if((v==="upscale"||v==="office"||v==="towers")&&i>=4)for(let S=e.a0+10;S<e.a1-10;S+=l.range(12,20)){let[M,w]=a(S,i-.9);d(M,w,1.7)&&(Hd(c,M,w,m,l.range(2,3.2),l),h(M,w,1.7))}if(_&&i>=3&&l.chance(.5)){let S=l.int(5,12),M=e.a0+l.range(6,Math.max(6.1,r-6-S*.6)),[w,A]=a(M+S*.3,i-.6);d(w,A,S*.32)&&(Wd(c,w,A,m,S,l),h(w,A,S*.32))}if(n.kind==="arterial"&&i>=4.6&&r>30&&Xp[v]&&l.chance(_?.4:Xp[v])){let S=l.chance(.5)?e.a0+l.range(6,10):e.a1-l.range(6,10),M=i-1.6,w=[-2.6,0,2.6].map(A=>a(S+A,M));if(w.every(([A,E])=>d(A,E,1.3))){let[A,E]=w[1],R=l.chance(.5)?0:Math.PI;Gp(c,A,E,o+R,l);for(let[L,N]of w)h(L,N,1.4)}}if((v==="entertainment"||v==="neon")&&i>=2.4)for(let S=e.a0+l.range(4,8);S<e.a1-4;S+=l.range(8,16)){if(!l.chance(.45))continue;let[M,w]=a(S,i-.35);d(M,w,.4)&&(cf(c,M,w,o+l.range(-.4,.4),l,l.range(.02,.3)),h(M,w,.5))}if(n.kind==="street"&&n.w>=7&&(v==="mixed"||v==="office"||v==="neon"||v==="upscale")&&r>40&&l.chance(.3)){let S=l.int(2,5),M=e.a0+l.range(10,Math.max(10.1,r-10-S*6)),w=new Lt(t.seed^39500^e.k.charCodeAt(0)),A=6,E=!0;for(let R=0;R<=S&&E;R++){let[L,N]=a(M+R*A,.35);E=d(L,N,.4)}if(E){c.mb.reset().mat(T.PAINT,0,pe).hex("#f0f0ea");for(let U=0;U<=S;U++){let[G,O]=a(M+U*A,.35);Zd(c,G,O,o,w),h(G,O,.4);let[W,V]=a(M+U*A-.06,-.05),[$,J]=a(M+U*A+.06,-2);c.mb.reset().mat(T.PAINT,0,pe).hex("#f0f0ea").flat(Math.min(W,$),Math.min(V,J),Math.max(W,$),Math.max(V,J),.018,1)}let[R,L]=a(M,-1.95),[N,P]=a(M+S*A,-2.07);c.mb.flat(Math.min(R,N),Math.min(L,P),Math.max(R,N),Math.max(L,P),.018,1),c.mb.reset()}}if((v==="neon"||v==="entertainment"||v==="mixed")&&l.chance(.35)){let S=e.a0+l.range(4,r-4);for(let M=0;M<l.int(1,4);M++){let[w,A]=a(S+M*.9,i-.7);d(w,A,.5)&&(Ka(c,w,A,o+Math.PI+l.range(-.2,.2),l),h(w,A,.5))}}}if(y&&r>12){if(l.chance(b?.35:.15)){let S=e.a0+l.range(5,r-5),[M,w]=i>1.8?a(S,i-.6):a(S,-.75);d(M,w,1)&&(kd(c,M,w,o+Math.PI,l),h(M,w,1))}if(l.chance(v==="oldtown"?.3:.15)){let S=e.a0+l.range(5,r-5),[M,w]=i>1.5?a(S,i-.3):a(S,-.35);d(M,w,.8)&&(Gd(c,M,w,o,l),h(M,w,.8))}if(l.chance(v==="oldtown"?.14:.05)){let S=e.a0+l.range(3,6),[M,w]=a(S,i+.7);d(M,w,.9)&&!this.blockedByBuilding(M,w,t)&&(Bd(c,M,w,o,l),h(M,w,.9))}}if(n.kind!=="alley"&&n.w>=6){if(_&&(n.kind==="arterial"||n.kind==="street")&&l.chance(.45)){let S=l.int(2,5),M=e.a0+l.range(10,Math.max(10.1,r-10-S*5.4));for(let w=0;w<S;w++){let[A,E]=a(M+w*5.4,-1.15);Ke(f,A,E)>ne.half+3&&!this.onBridgeXZ(A,E)&&$i(c,A,E,p,"taxi",l)}}else if(l.chance(n.kind==="arterial"?.06:y?.18:.1)){let[S,M]=a(e.a0+l.range(10,Math.max(10.1,r-10)),b?-1:-1.15),w=v==="oldtown"||v==="residential"?l.pick(["truck","truck","kei","van"]):l.pick(["van","van","truck","sedan"]);Ke(f,S,M)>ne.half+3&&!this.onBridgeXZ(S,M)&&$i(c,S,M,p,w,l)}if(n.kind==="street"&&n.w>=7&&l.chance(.05)){let[S,M]=a(e.a0+r*l.range(.3,.7),-.45);Ke(f,S,M)>ne.half+6&&!this.onBridgeXZ(S,M)&&Xd(c,S,M,o,l)}}}onBridgeXZ(t,e){for(let n of this.city.bridges)if(t>n.x0-2&&t<n.x1+2&&e>n.z0-2&&e<n.z1+2)return!0;return!1}blockedByBuilding(t,e,n){for(let i of n.lots){let r=i.b;if(!(!r||!r.shells.length)){for(let a of r.shells)if(t>a.x0-.9&&t<a.x1+.9&&e>a.z0-.9&&e<a.z1+.9)return!0}}return!1}pocketPark(t,e,n){let i=e.mb,r={x0:t.x0+t.sw.w+.3,z0:t.z0+t.sw.n+.3,x1:t.x1-t.sw.e-.3,z1:t.z1-t.sw.s-.3};i.reset().white().mat(T.GRASS,0,pe).flat(r.x0+2,r.z0+2,r.x1-2,r.z1-2,Rt+.02,4);let a=(r.x0+r.x1)/2,o=(r.z0+r.z1)/2;i.mat(T.PAINT).hex("#e8a020"),i.box(a-1.2,Rt,o-.6,a-.2,Rt+2,o+.6),i.hex("#3a8ae8").quad(a-.2,Rt+2,o-.5,a-.2,Rt+2,o+.5,a+2.5,Rt+.3,o+.5,a+2.5,Rt+.3,o-.5),e.box(a-1.2,0,o-.6,a-.2,Rt+2,o+.6),i.mat(T.METAL).hex("#d84a3a");let c=a-5,h=o+4;i.beam(c-2,Rt,h,c-1.5,Rt+2.4,h,.08,.08).beam(c+2,Rt,h,c+1.5,Rt+2.4,h,.08,.08),i.beam(c-1.5,Rt+2.4,h,c+1.5,Rt+2.4,h,.08,.08),i.hex("#333").box(c-1,Rt+.45,h-.2,c-.4,Rt+.5,h+.2).box(c+.4,Rt+.45,h-.2,c+1,Rt+.5,h+.2),i.mat(T.DIRT).hex("#d8c8a0").box(a+3,Rt,o-5,a+6,Rt+.2,o-2,{tile:2}),i.reset();for(let u=0;u<6;u++){let f=n.chance(.5)?n.range(r.x0+1,r.x0+3):n.range(r.x1-3,r.x1-1),l=n.range(r.z0+1,r.z1-1);dn(e,f,l,n.pick(["cherry","zelkova","ginkgo","cherry"]),n.range(.8,1.1),Rt)}Qn(i,a,r.z0+3,0),Qn(i,a+3,r.z1-3,Math.PI),Dn(e,a-6,o-4,0,"classic",.1),Dn(e,a+6,o+4,Math.PI,"classic",.15),vs(e,r.x0+.9,o,Math.PI/2,2),i.mat(T.F_BLANK).hex("#d8d0c0").box(r.x1-4,Rt,r.z0+1,r.x1-1,Rt+2.6,r.z0+3.5),i.mat(T.ROOF_TILE_GREY).hex("#ffffff").hipRoof(r.x1-4,r.z0+1,r.x1-1,r.z0+3.5,Rt+2.6,.8,.3),i.reset(),e.box(r.x1-4,0,r.z0+1,r.x1-1,3.4,r.z0+3.5)}nodeDetail(t,e){let n=e.rng;if(t.signal){let i=t.wx/2+1.2,r=t.wz/2+1.2,a=[[-i,-r],[i,-r],[i,r],[-i,r]];if(a.forEach(([o,c],h)=>{let u=t.x+o,f=t.z+c;if(ui(this.city,u,f)<1)return;let l=e.mb;l.reset().mat(T.METAL).hex("#8a9096").cyl(u,0,f,.1,.09,5.8,6,1),e.box(u-.12,0,f-.12,u+.12,5.8,f+.12);let d=h%2===0,m=h===0||h===3?1:-1,p,x,g;d?(p=0,x=-Math.sign(c)*4.5,g=o<0?-Math.PI/2:Math.PI/2):(p=-Math.sign(o)*4.5,x=0,g=c<0?Math.PI:0);let _=u+p,v=f+x;l.beam(u,5.6,f,_,5.6,v,.1,.1),l.at(_,5.25,v,g).mat(T.METAL).hex("#3a3e44").box(-1,0,-.18,1,.5,0),l.hex("#111").box(-1.2,.48,-.25,1.2,.52,.05);for(let b of[-.65,0,.65])l.hex("#1a1a1a").cyl(b,.25,0,.17,.17,.01,8,0);l.reset(),e.signals.push({kind:"car",x:_,y:5.5,z:v,yaw:g,node:t,axis:d?"x":"z"});let y=d?c<0?0:Math.PI:o<0?Math.PI/2:-Math.PI/2;if(l.at(u,2.6,f,y).mat(T.METAL).hex("#3a3e44").box(-.2,0,.1,.2,.8,.35),l.reset(),e.signals.push({kind:"ped",x:u,y:2.6,z:f,yaw:y,node:t,axis:d?"z":"x"}),h===t.id%4&&qd(e,u,f,Math.atan2(Math.sign(o),Math.sign(c))),n.chance(.5)){let b=hi["plaque_"+this.city.districtAt(t.x,t.z).id];b&&(e.sb.at(u,0,f,g+Math.PI).mat(0,.3,0,1).white().sign(0,4.2,.12,1.1,.42,0,b,!0,!1),e.sb.reset())}}),t.major)for(let[o,c]of a){let h=t.x+o*1.05,u=t.z+c*1.05;e.mb.reset().mat(T.TACTILE).hex("#ffffff").flat(h-.9,u-.9,h+.9,u+.9,Rt+.005,.6)}}else if(t.roads.length>=2&&t.roads.every(i=>i.kind==="lane"||i.kind==="alley"||i.kind==="street")){if(n.chance(.55)&&t.wx>0&&t.wz>0){let i=n.sign(),r=n.sign(),a=t.x+i*(t.wx/2+.4),o=t.z+r*(t.wz/2+.4);ui(this.city,a,o)>1&&(Cd(e,a,o,Math.atan2(-i,-r)),e.box(a-.1,0,o-.1,a+.1,3,o+.1))}if(n.chance(.25)&&t.wx>0&&t.wz>0){let i=n.sign(),r=n.sign(),a=n.chance(.7)?"#f06a1a":"#f0f0ec",o=t.roads.some(c=>c.axis==="z"&&Math.abs(c.c-t.x)<.6&&t.z+r*6>c.a0&&t.z+r*6<c.a1);for(let c=0;o&&c<3;c++){let h=t.x+i*(t.wx/2-.2),u=t.z+r*(t.wz/2+.6+c*.8);ui(this.city,h,u)>1&&Kd(e.mb,h,u,a)}}if(n.chance(.3)&&t.wx>0){let i=t.x-t.wx/2-.5,r=t.z+t.wz/2+.5;ui(this.city,i,r)>1&&Id(e,i,r,n.pick([0,Math.PI/2]),n.int(0,5))}}if(t.scramble)for(let[i,r]of[[-1,-1],[1,-1],[1,1],[-1,1]])Dn(e,t.x+i*(t.wx/2+2.5),t.z+r*(t.wz/2+2.5),Math.atan2(-i,-r),"modern",.05)}bridgeDetail(t,e){let n=t.road,i=e.mb,r=t.a1-t.a0;for(let a of[-1,1])for(let o=t.a0+3;o<t.a1-2;o+=Math.max(8,r/3)){let c=t.axis==="x"?o:n.c+a*(n.w/2+.3),h=t.axis==="x"?n.c+a*(n.w/2+.3):o,u=t.axis==="x"?a<0?0:Math.PI:a<0?Math.PI/2:-Math.PI/2;Dn(e,c,h,u,"classic",.1+e.rng.next()*.1)}if(i.reset().mat(T.METAL).hex("#4a5a6a"),t.axis==="x")for(let a of[n.z0-.3,n.z1+.3])i.box(t.a0,.9,a-.04,t.a1,1.25,a+.04);else for(let a of[n.x0-.3,n.x1+.3])i.box(a-.04,.9,t.a0,a+.04,1.25,t.a1)}riverDetail(t,e){let n=this.city,i=n.river.pts,r=new Lt(t.id*31+5);e.rng=r;let a=ne.half,o=(l,d)=>l>=t.x0&&l<t.x1&&d>=t.z0&&d<t.z1,c=(l,d)=>n.bridges.some(m=>l>m.x0-1&&l<m.x1+1&&d>m.z0-1&&d<m.z1+1),h=(l,d)=>{let m=i[Math.max(0,l-1)],p=i[Math.min(i.length-1,l+1)],x=p[0]-m[0],g=p[1]-m[1],_=Math.hypot(x,g)||1;return[i[l][0]-g/_*d,i[l][1]+x/_*d,x/_,g/_]},u=e.mb,f={1:null,"-1":null};for(let l=0;l<i.length-1;l++)for(let d of[1,-1]){let m=h(l,d*(a+.25)),p=h(l+1,d*(a+.25)),x=(m[0]+p[0])/2,g=(m[1]+p[1])/2;if(o(x,g)){if(c(x,g)){f[d]=null;continue}if(u.reset().mat(T.METAL).hex("#5a6a5a"),u.beam(m[0],Rt+1.05,m[1],p[0],Rt+1.05,p[1],.06,.06),u.beam(m[0],Rt+.55,m[1],p[0],Rt+.55,p[1],.04,.04),u.at(m[0],Rt,m[1],0).cyl(0,0,0,.05,.05,1.1,4,1),u.reset(),e.seg(m[0],m[1],p[0],p[1],-5,Rt+1.1,.08),l%2===0){let _=h(l,d*(a+3.2));if(o(_[0],_[1])&&!c(_[0],_[1])&&!this.nearRoad(_[0],_[1]))if(l%4===0)dn(e,_[0],_[1],"cherry",r.range(1,1.3),Rt);else{u.reset().mat(T.WOOD).hex("#6a4a30").at(_[0],Rt,_[1],0).cbox(0,0,0,.14,2.6,.14),u.reset();let v={x:_[0],y:Rt+2.5,z:_[1]};Fn(e,_[0],Rt+1.9,_[1],r.range(.05,.25),.9,"bonbori"),f[d]&&Math.hypot(f[d].x-v.x,f[d].z-v.z)<30&&Ir(u,f[d],v,.4,.02),f[d]=v,e.box(_[0]-.1,0,_[1]-.1,_[0]+.1,2.6,_[1]+.1)}}}}}nearRoad(t,e){let n=this.city.chunkAt(t,e);for(let i of n.roads)if(t>i.x0-1.5&&t<i.x1+1.5&&e>i.z0-1.5&&e<i.z1+1.5)return!0;return!1}};function uy(s="#0c1a20"){let t={...Bt,uDeep:{value:new ft(s).convertSRGBToLinear()},uSunDirW:{value:new B(0,1,0)},uSunColW:{value:new ft(1,1,1)},uSkyCol:{value:new ft(.3,.4,.6)}};return new _e({uniforms:t,side:bn,vertexShader:`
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
      }`})}function Yp(s,t){let e=uy("#0e1c22"),n=s.river.pts,i=[],r=[],a=ne.half+.2;for(let f=0;f<n.length;f++){let l=n[Math.max(0,f-1)],d=n[Math.min(n.length-1,f+1)],m=d[0]-l[0],p=d[1]-l[1],x=Math.hypot(m,p)||1;if(i.push(n[f][0]-p/x*a,ne.water,n[f][1]+m/x*a),i.push(n[f][0]+p/x*a,ne.water,n[f][1]-m/x*a),f>0){let g=f*2;r.push(g-2,g,g-1,g-1,g,g+1)}}let o=new Le;o.setAttribute("position",new se(i,3)),o.setIndex(r),o.computeBoundingSphere();let c=new Se(o,e);t.add(c);let h=new Gi(9e3,12e3,1,1);h.rotateX(-Math.PI/2),h.translate(le.coastX+4500,-1.2,0);let u=new Se(h,e);return t.add(u),{mat:e,river:c,bay:u}}var dy={video:0,vled:1,small:2,ticker:3,info:4};function py(s,t){let e=Math.sin(s*12.9898+t*78.233)*43758.5453;return e-Math.floor(e)}function hf(s,t){let e=(s||[]).slice(0,t).map(i=>new be(i.u0,i.v0,i.u1,i.v1));e.length||e.push(new be(0,0,1,1));let n=e.length;for(;e.length<t;)e.push(e[e.length%n]);return e}function qp(s,t,e){let n=[],i=[],r=[],a=[],o=0,c=(m,p,x,g,_)=>{for(let v=0;v<4;v++)n.push(m[v][0],m[v][1],m[v][2]),i.push(p[v][0],p[v][1]),r.push(x,g,_,0);a.push(o,o+1,o+2,o,o+2,o+3),o+=4},h=[[0,0],[1,0],[1,1],[0,1]];for(let m of s.buildings)for(let p of m.screens||[]){let x=p.F,g=dy[p.kind||"video"],_=x.oy+p.y0,v=x.oy+p.y0+p.h,y=py(x.wx(p.x,0)*1.37,x.wz(p.x,0)*.91+p.y0);if(p.blade){let b=p.z0,S=p.z1,M=p.x,w=(S-b)/p.h,A=(E,R,L)=>[x.wx(E,R),L,x.wz(E,R)];c([A(M+.03,S,_),A(M+.03,b,_),A(M+.03,b,v),A(M+.03,S,v)],h,y,w,g),c([A(M-.03,b,_),A(M-.03,S,_),A(M-.03,S,v),A(M-.03,b,v)],h,y,w,g)}else{let b=p.z??.25,S=p.x-p.w/2,M=p.x+p.w/2,w=(A,E)=>[x.wx(A,b),E,x.wz(A,b)];c([w(S,_),w(M,_),w(M,v),w(S,v)],h,y,p.w/p.h,g)}}if(!o)return null;let u=new Le;u.setAttribute("position",new se(n,3)),u.setAttribute("uv",new se(i,2)),u.setAttribute("aSeed",new se(r,4)),u.setIndex(a),u.computeBoundingSphere();let f=[...St.billboard||[],...St.poster||[]],l=new _e({uniforms:{uAtlas:{value:e},uRects:{value:hf(f,32)},uRectsV:{value:hf(St.vsign,16)},uRectsH:{value:hf([...St.hsign||[],...St.tenant||[]],16)},uTime:Bt.uTime,uNight:Bt.uNight,uFogColor:Bt.uFogColor,uFogDensity:Bt.uFogDensity},vertexShader:`
      attribute vec4 aSeed; varying vec2 vUv; varying vec4 vSeed; varying float vDist;
      void main(){ vUv = uv; vSeed = aSeed; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,fragmentShader:`
      uniform sampler2D uAtlas; uniform vec4 uRects[32]; uniform vec4 uRectsV[16]; uniform vec4 uRectsH[16];
      uniform float uTime; uniform float uNight; uniform vec3 uFogColor; uniform float uFogDensity;
      varying vec2 vUv; varying vec4 vSeed; varying float vDist;
      float h(float x){ return fract(sin(x * 91.7) * 43758.5); }
      vec3 hue(float t){ return 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.0, 0.33, 0.67))); }
      vec4 rA(float k){ int i = int(mod(k, 32.0)); vec4 r = uRects[0]; for (int j = 0; j < 32; j++) if (j == i) r = uRects[j]; return r; }
      vec4 rV(float k){ int i = int(mod(k, 16.0)); vec4 r = uRectsV[0]; for (int j = 0; j < 16; j++) if (j == i) r = uRectsV[j]; return r; }
      vec4 rH(float k){ int i = int(mod(k, 16.0)); vec4 r = uRectsH[0]; for (int j = 0; j < 16; j++) if (j == i) r = uRectsH[j]; return r; }
      vec3 tex(vec4 r, vec2 q){ return texture2D(uAtlas, vec2(mix(r.x, r.z, q.x), mix(r.y, r.w, q.y))).rgb; }
      float lum(vec3 c){ return dot(c, vec3(0.3, 0.55, 0.15)); }

      // --- big video screen: ads with push-in, wipes, full-screen colour animations
      vec3 slide(float k, vec2 uv, float asp) {
        float mode = h(k * 3.1);
        vec3 bg = hue(h(k) + uTime * 0.02) * 0.35;
        if (mode < 0.3) {
          float t = uTime * (0.5 + h(k + 1.0));
          float pat = mode < 0.15 ? step(0.5, fract(uv.x * 6.0 - t)) : smoothstep(0.42, 0.4, length(fract(uv * vec2(asp, 1.0) * 2.0 - t * 0.2) - 0.5));
          return mix(bg, hue(h(k + 2.0) + t * 0.05), pat);
        }
        vec2 q = (uv - 0.5) * vec2(1.06, 1.12) + 0.5;
        if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return bg;
        return tex(rA(k), q);
      }
      vec3 video(vec2 uv, float sd, float asp, float period) {
        float t = uTime / period + sd * 50.0;
        float k = floor(t + 0.0), f = fract(t);
        k += floor(sd * 32.0);
        vec2 zuv = (uv - 0.5) * (1.0 - f * 0.06) + 0.5;
        vec3 c = slide(k, zuv, asp);
        float w = smoothstep(0.92, 1.0, f);
        if (w > 0.0) {
          vec3 c2 = slide(k + 1.0, uv, asp);
          float tr = h(k * 5.3);
          float m = tr < 0.33 ? step(uv.x, w * 1.1) : tr < 0.66 ? step(1.0 - uv.y, w * 1.1) : step(h(floor(uv.y * 24.0) + k), w);
          c = mix(c, c2, m);
        }
        return c;
      }
      // --- vertical LED blade: shop names, scrolling, colour sweeps, flashing
      vec3 vled(vec2 uv, float sd) {
        float sp = 4.0 + sd * 6.0;
        float t = uTime / sp + sd * 31.0;
        float k = floor(t), f = fract(t);
        float mode = h(k * 1.7 + sd * 9.0);
        vec4 r = rV(k + floor(sd * 16.0));
        vec3 bg = hue(h(k + sd)) * 0.18;
        vec3 c;
        if (mode < 0.22) {
          float bars = step(0.5, fract(uv.y * 7.0 - uTime * 1.4 * (0.5 + sd)));
          c = mix(bg, hue(h(k + 3.0) + uv.y * 0.35 + uTime * 0.08), bars);
        } else {
          vec2 q = uv;
          if (mode < 0.5) q.y = fract(q.y + uTime * (0.08 + 0.06 * sd));
          else q.y += 1.0 - min(1.0, f * 5.0);   // message drops in from the top
          c = q.y > 1.0 ? bg : tex(r, q);
          if (mode > 0.86) c = mix(c, (1.0 - c) * hue(h(k)), step(0.5, fract(uTime * 1.6 + sd)));
          if (mode > 0.5 && mode <= 0.86) c *= 0.75 + 0.25 * step(0.5, fract(uv.y * 30.0 - uTime * 3.0));
        }
        // dark gap between messages
        c *= smoothstep(0.0, 0.04, f) * smoothstep(1.0, 0.97, f);
        return c;
      }
      // --- scrolling dot-matrix ticker
      vec3 ticker(vec2 uv, float sd, float asp) {
        float cyc = floor(uTime / (14.0 + sd * 10.0) + sd * 7.0);
        vec4 r = rH(cyc + floor(sd * 16.0));
        float ea = max(0.5, (r.z - r.x) / max(1e-4, r.w - r.y));
        float x = uv.x * asp / ea + uTime * (0.25 + 0.1 * sd);
        vec2 q = vec2(fract(x), uv.y);
        vec3 tc = tex(r, q);
        vec3 bgS = tex(r, vec2(0.02, 0.05));
        float on = step(0.22, abs(lum(tc) - lum(bgS)));
        vec3 ledCol = h(sd * 13.0) < 0.5 ? vec3(1.0, 0.55, 0.08) : h(sd * 13.0) < 0.8 ? vec3(1.0, 0.12, 0.06) : vec3(0.2, 1.0, 0.35);
        vec2 dg = fract(uv * vec2(asp * 14.0, 14.0));
        float dotm = smoothstep(0.48, 0.25, length(dg - 0.5));
        return ledCol * on * dotm * 1.2 + ledCol * 0.03;
      }
      // --- station / street information board: rows of text, blinking times
      vec3 info(vec2 uv, float sd, float asp) {
        float rows = 4.0;
        float ri = floor(uv.y * rows);
        vec2 ru = vec2(uv.x, fract(uv.y * rows));
        vec3 bg = vec3(0.01, 0.03, 0.09);
        if (ru.y < 0.1 || ru.y > 0.9) return bg;
        float page = floor(uTime / (9.0 + sd * 4.0) + sd * 3.0);
        vec4 r = rH(ri * 3.0 + page + floor(sd * 16.0));
        float ea = max(0.5, (r.z - r.x) / max(1e-4, r.w - r.y));
        float span = 0.62;
        vec3 c = bg;
        if (ru.x < span) {
          vec2 q = vec2(ru.x / span, (ru.y - 0.1) / 0.8);
          q.x = q.x * min(1.0, (span * asp / rows) / ea);
          vec3 tc = tex(r, q);
          float on = step(0.25, abs(lum(tc) - lum(tex(r, vec2(0.02, 0.05)))));
          c = mix(bg, ri == rows - 1.0 ? vec3(1.0, 0.7, 0.15) : vec3(0.9, 0.95, 1.0), on);
        } else {
          // departure time digits as blocky bars
          float dx = (ru.x - span) / (1.0 - span);
          float cell = floor(dx * 5.0);
          float on = step(0.35, h(cell + ri * 7.0 + page)) * step(0.15, fract(dx * 5.0)) * step(0.25, ru.y) * step(ru.y, 0.75);
          float blink = ri == 0.0 ? step(0.5, fract(uTime * 0.8)) : 1.0;
          c = mix(bg, vec3(1.0, 0.6, 0.1), on * blink);
        }
        return c;
      }
      void main(){
        float sd = vSeed.x, asp = vSeed.y;
        int kind = int(vSeed.z + 0.5);
        vec2 uv = vUv;
        vec3 c;
        float grid = 160.0;
        if (kind == 1) { c = vled(uv, sd); grid = 60.0; }
        else if (kind == 2) { c = video(uv, sd, asp, 3.5 + sd * 3.0); grid = 70.0; }
        else if (kind == 3) { c = ticker(uv, sd, asp); grid = 0.0; }
        else if (kind == 4) { c = info(uv, sd, asp); grid = 0.0; }
        else c = video(uv, sd, asp, 7.0 + sd * 5.0);
        if (grid > 0.0) {
          // LED texture: pixel grid + scanline
          vec2 px = fract(vUv * vec2(grid * max(asp, 0.2), grid));
          float gm = 0.75 + 0.25 * smoothstep(0.5, 0.2, abs(px.x - 0.5)) * smoothstep(0.5, 0.2, abs(px.y - 0.5));
          c *= gm * (0.95 + 0.05 * sin(vUv.y * 600.0 + uTime * 30.0));
        }
        // each sign breathes a little on its own
        c *= 0.9 + 0.1 * sin(uTime * (0.5 + sd) + sd * 40.0);
        c *= mix(1.0, 2.6, uNight);
        float fog = 1.0 - exp(-uFogDensity * uFogDensity * vDist * vDist);
        gl_FragColor = vec4(mix(c, uFogColor, fog * 0.85), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),d=new Se(u,l);return d.layers.enable(1),t.add(d),d}var my=`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;
  }`,gy=`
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
  }`,io=class{constructor(t){this.uniforms={uSunDir:{value:new B(0,1,0)},uMoonDir:{value:new B(0,-1,0)},uZenith:{value:new ft},uHorizon:{value:new ft},uGround:{value:new ft},uSunCol:{value:new ft},uGlowCol:{value:new ft},uCityGlow:{value:new ft("#4a3448")},uNightS:{value:0},uCloud:{value:.3},uOvercast:{value:0},uTime:Bt.uTime,uMoonPhase:{value:.6},uFuji:{value:1}};let e=new _e({uniforms:this.uniforms,vertexShader:my,fragmentShader:gy,side:xn,depthWrite:!1,depthTest:!0,fog:!1});this.mesh=new Se(new Ls(5e3,48,24),e),this.mesh.frustumCulled=!1,this.mesh.renderOrder=-10,this.mesh.layers.enableAll(),t.add(this.mesh)}follow(t){this.mesh.position.copy(t.position)}},Vt=s=>new ft(s).convertSRGBToLinear(),Yc=[{e:-18,zen:Vt("#04060e"),hor:Vt("#141626"),sun:Vt("#000000"),glow:Vt("#000000"),hemiS:Vt("#1a2238"),hemiG:Vt("#0a0a0e"),fog:Vt("#0d0f1a")},{e:-8,zen:Vt("#0a1028"),hor:Vt("#2a2440"),sun:Vt("#3a2a40"),glow:Vt("#3a2038"),hemiS:Vt("#22304e"),hemiG:Vt("#100e14"),fog:Vt("#1a1a2c")},{e:-2,zen:Vt("#1c2a58"),hor:Vt("#80607e"),sun:Vt("#ff8a5a"),glow:Vt("#d87a64"),hemiS:Vt("#4a5a8a"),hemiG:Vt("#2a1e22"),fog:Vt("#5a4466")},{e:3,zen:Vt("#3a5a9a"),hor:Vt("#f0b494"),sun:Vt("#ffa060"),glow:Vt("#f0a070"),hemiS:Vt("#8a94b4"),hemiG:Vt("#4a3a30"),fog:Vt("#a8949a")},{e:12,zen:Vt("#4a7ac0"),hor:Vt("#e8d0b8"),sun:Vt("#ffe0b0"),glow:Vt("#ffd0a0"),hemiS:Vt("#b8c4dc"),hemiG:Vt("#6a6050"),fog:Vt("#c8ccd4")},{e:35,zen:Vt("#3a72c8"),hor:Vt("#c4d8ec"),sun:Vt("#fff4e4"),glow:Vt("#fff0d8"),hemiS:Vt("#c8d2e2"),hemiG:Vt("#7a7466"),fog:Vt("#b8c8dc")},{e:90,zen:Vt("#2c68c8"),hor:Vt("#bcd4ee"),sun:Vt("#ffffff"),glow:Vt("#fff8ec"),hemiS:Vt("#ccd6e6"),hemiG:Vt("#80786a"),fog:Vt("#b4c6dc")}];function xy(s,t){let e=0;for(;e<Yc.length-2&&s>Yc[e+1].e;)e++;let n=Yc[e],i=Yc[e+1],r=Xt((s-n.e)/(i.e-n.e),0,1);for(let a of["zen","hor","sun","glow","hemiS","hemiG","fog"])t[a].copy(n[a]).lerp(i[a],r);return t}var qc=class{constructor(){this.hours=20.5,this.speed=1/60,this.paused=!1,this.sunDir=new B,this.moonDir=new B,this.pal={zen:new ft,hor:new ft,sun:new ft,glow:new ft,hemiS:new ft,hemiG:new ft,fog:new ft},this.day=0}update(t){this.paused||(this.hours+=t*this.speed,this.hours>=24&&(this.hours-=24,this.day++));let e=this.hours,n=(e-5.33)/13.33*Math.PI;this.sunDir.set(Math.cos(n),Math.sin(n)*.86,Math.sin(Math.max(0,Math.min(Math.PI,n)))*.42+.08).normalize();let i=n+Math.PI+.35;this.moonDir.set(Math.cos(i)*.9,Math.sin(i)*.75,.35).normalize(),this.elev=Math.asin(this.sunDir.y)*180/Math.PI,xy(this.elev,this.pal),this.night=Si(6,-7,this.elev),this.lamps=Si(10,-9,this.elev);let r;e>=17||e<.5?r=.95:e<4.5?r=Ye(.95,.42,Si(.5,3,e)):r=Ye(.42,.75,Si(4.5,6.5,e)),this.occ=r;let a;e>=7&&e<18.5?a=1:e>=18.5?a=Ye(1,.32,Si(18.5,23.5,e)):e<4?a=Ye(.32,.14,Si(0,3,e)):a=Ye(.14,1,Si(5,7.5,e)),this.office=a}label(){let t=Math.floor(this.hours),e=Math.floor((this.hours-t)*60);return String(t).padStart(2,"0")+":"+String(e).padStart(2,"0")}},Kc=class{constructor(t){this.hemi=new ha(16777215,4473924,1),t.add(this.hemi),this.sun=new pa(16777215,1),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048);let e=this.sun.shadow.camera;e.left=-110,e.right=110,e.top=110,e.bottom=-110,e.near=10,e.far=900,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.6,t.add(this.sun),t.add(this.sun.target),this.fogColor=new ft}update(t,e,n,i,r,a){let o=t.pal,c=e.overcast,h=1-t.night,u=t.sunDir.y<.02,f=u?t.moonDir:t.sunDir,l=600;this.sun.position.set(r.x+f.x*l,r.y+Math.max(.08,f.y)*l,r.z+f.z*l),this.sun.target.position.copy(r);let d=u?.22*Si(0,.25,t.moonDir.y)*(1-c*.85):3.2*Si(-.02,.12,t.sunDir.y)*(1-c*.75);this.sun.intensity=d,u?this.sun.color.set("#9fb4ff").convertSRGBToLinear():this.sun.color.copy(o.sun),this.sun.castShadow=d>.05&&this.shadowsEnabled!==!1;let m=new ft(.32,.34,.38);this.hemi.color.copy(o.hemiS).lerp(m,c*.6*h),this.hemi.groundColor.copy(o.hemiG),this.hemi.intensity=Ye(.55,1.55,h)*(1-c*.25),this.fogColor.copy(o.fog);let p=new ft(.32,.34,.37).multiplyScalar(Ye(.12,1,h));this.fogColor.lerp(p,c*.7),t.night>0&&this.fogColor.lerp(new ft("#2a2236").convertSRGBToLinear(),t.night*.45),i.fog.color.copy(this.fogColor),i.fog.density=Ye(.0011,.0034,c)*(1+e.mist*1.5)*Ye(1.15,1,h),Bt.uFogColor.value.copy(this.fogColor),Bt.uFogDensity.value=i.fog.density;let x=n.uniforms;x.uSunDir.value.copy(t.sunDir),x.uMoonDir.value.copy(t.moonDir),x.uZenith.value.copy(o.zen).lerp(new ft(.2,.22,.25).multiplyScalar(Ye(.08,1,h)),c*.85),x.uHorizon.value.copy(o.hor).lerp(this.fogColor,.35+c*.6),x.uGround.value.copy(this.fogColor).multiplyScalar(.6),x.uSunCol.value.copy(o.sun),x.uGlowCol.value.copy(o.glow),x.uNightS.value=t.night,x.uCloud.value=e.clouds,x.uOvercast.value=c,x.uFuji.value=1-e.mist,Bt.uNight.value=Math.max(t.night,c*.35*h+0),Bt.uLamps.value=Math.min(1,t.lamps+c*.45),Bt.uOcc.value=t.occ,Bt.uOffice.value=t.office,a.toneMappingExposure=Ye(1.05,.95,h)*(1+c*.15*h)}};var Zc={clear:{clouds:.15,overcast:0,rain:0,mist:0},cloudy:{clouds:.75,overcast:.35,rain:0,mist:.15},rain:{clouds:1,overcast:.85,rain:.75,mist:.35},storm:{clouds:1,overcast:1,rain:1,mist:.5},mist:{clouds:.5,overcast:.5,rain:0,mist:1},drizzle:{clouds:.9,overcast:.6,rain:.3,mist:.3}},Kp=Object.keys(Zc),Jc=class{constructor(t){this.rng=new Lt(Date.now()&65535),this.state="drizzle",this.target={...Zc[this.state]},Object.assign(this,{clouds:this.target.clouds,overcast:this.target.overcast,rain:this.target.rain,mist:this.target.mist}),this.wet=.8,this.timer=240,this.auto=!0;let e=9e3,n=new Float32Array(e*2*3),i=new Float32Array(e*2),r=new Lt(5);for(let u=0;u<e;u++){let f=r.range(-30,30),l=r.range(0,30),d=r.range(-30,30);n.set([f,l,d,f,l,d],u*6),i[u*2]=0,i[u*2+1]=1}let a=new Le;a.setAttribute("position",new We(n,3)),a.setAttribute("aEnd",new We(i,1)),this.rainMat=new _e({uniforms:{uTime:Bt.uTime,uCam:{value:new B},uRainI:{value:0},uNight:Bt.uNight,uWind:Bt.uWind,uCol:{value:new ft}},vertexShader:`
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
        void main(){ gl_FragColor = vec4(uCol * (vA * 0.65 + 0.04) * uRainI, 1.0); }`,transparent:!0,depthWrite:!1,blending:Vi}),this.rainMesh=new na(a,this.rainMat),this.rainMesh.frustumCulled=!1,this.rainMesh.renderOrder=5,t.add(this.rainMesh);let o=700,c=new Float32Array(o*3);for(let u=0;u<o;u++)c.set([r.range(-25,25),r.range(0,14),r.range(-25,25)],u*3);let h=new Le;h.setAttribute("position",new We(c,3)),this.petalMat=new _e({uniforms:{uTime:Bt.uTime,uCam:{value:new B},uAmt:{value:0},uPx:{value:1}},vertexShader:`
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
        }`}),this.petals=new ia(h,this.petalMat),this.petals.frustumCulled=!1,t.add(this.petals),this.lightning=0,this.flash=0}set(t,e=!1){Zc[t]&&(this.state=t,this.target={...Zc[t]},e&&Object.assign(this,{clouds:this.target.clouds,overcast:this.target.overcast,rain:this.target.rain,mist:this.target.mist}),this.timer=this.rng.range(200,520))}update(t,e,n,i,r){if(this.auto&&(this.timer-=t,this.timer<=0)){let o=(this.rng.weighted,null),c={clear:["cloudy","clear","mist"],cloudy:["rain","clear","drizzle","cloudy"],rain:["drizzle","storm","cloudy"],storm:["rain"],mist:["clear","cloudy"],drizzle:["rain","cloudy","clear"]}[this.state];this.set(c[Math.floor(this.rng.next()*c.length)])}let a=1-Math.exp(-t/25);for(let o of["clouds","overcast","rain","mist"])this[o]=Ye(this[o],this.target[o],a);this.rain>.05?this.wet=Math.min(1,this.wet+t*this.rain*.05):this.wet=Math.max(0,this.wet-t*(n.night>.5?.0012:.004)),Bt.uRain.value=this.rain,Bt.uWet.value=Xt(this.wet,0,1),Bt.uWind.value=.3+this.overcast*.5+(this.state==="storm"?.6:0),this.rainMat.uniforms.uCam.value.copy(e.position),this.rainMat.uniforms.uRainI.value=_y(this.rain),this.rainMat.uniforms.uCol.value.setRGB(.55,.6,.68).multiplyScalar(Ye(1.1,.45,n.night)),this.rainMesh.visible=this.rain>.02,this.petalMat.uniforms.uCam.value.copy(e.position),this.petalMat.uniforms.uAmt.value=i*(1-this.rain*.7),this.petalMat.uniforms.uPx.value=r,this.petals.visible=i>.02,this.flash=Math.max(0,this.flash-t*4),this.state==="storm"&&this.rain>.8&&this.rng.chance(t*.05)&&(this.flash=1,this.thunderAt=1.5+this.rng.next()*4)}};function _y(s){return s=Xt(s,0,1),s*s*(3-2*s)}var Fr={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var Wn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},vy=new zs(-1,1,1,-1,0,1),ff=class extends Le{constructor(){super(),this.setAttribute("position",new se([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new se([0,2,0,0,2,0],2))}},yy=new ff,bs=class{constructor(t){this._mesh=new Se(yy,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,vy)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var Or=class extends Wn{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof _e?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Ki.clone(t.uniforms),this.material=new _e({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new bs(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var so=class extends Wn{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){let i=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}},$c=class extends Wn{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var jc=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let n=t.getSize(new Nt);this._width=n.width,this._height=n.height,e=new Ve(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:$e}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Or(Fr),this.copyPass.material.blending=Wi,this.timer=new ma}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let e=this.renderer.getRenderTarget(),n=!1;for(let i=0,r=this.passes.length;i<r;i++){let a=this.passes[i];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),a.needsSwap){if(n){let o=this.renderer.getContext(),c=this.renderer.state.buffers.stencil;c.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),c.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}so!==void 0&&(a instanceof so?n=!0:a instanceof $c&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new Nt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Qc=class extends Wn{constructor(t,e,n=null,i=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new ft}render(t,e,n){let i=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=i}};var Zp={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new ft(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var Ur=class s extends Wn{constructor(t,e=1,n,i){super(),this.strength=e,this.radius=n,this.threshold=i,this.resolution=t!==void 0?new Nt(t.x,t.y):new Nt(256,256),this.clearColor=new ft(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Ve(r,a,{type:$e,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){let f=new Ve(r,a,{type:$e,depthBuffer:!1});f.texture.name="UnrealBloomPass.h"+u,f.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(f);let l=new Ve(r,a,{type:$e,depthBuffer:!1});l.texture.name="UnrealBloomPass.v"+u,l.texture.generateMipmaps=!1,this.renderTargetsVertical.push(l),r=Math.round(r/2),a=Math.round(a/2)}let o=Zp;this.highPassUniforms=Ki.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new _e({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let c=[6,10,14,18,22];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(c[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new Nt(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let h=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=h,this.bloomTintColors=[new B(1,1,1),new B(1,1,1),new B(1,1,1),new B(1,1,1),new B(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Ki.clone(Fr.uniforms),this.blendMaterial=new _e({uniforms:this.copyUniforms,vertexShader:Fr.vertexShader,fragmentShader:Fr.fragmentShader,premultipliedAlpha:!0,blending:Vi,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new ft,this._oldClearAlpha=1,this._basic=new ki,this._fsQuad=new bs(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),i=Math.round(e/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new Nt(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(t,e,n,i,r){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let o=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this._fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[c].uniforms.direction.value=s.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[c]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=s.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[c]),t.clear(),this._fsQuad.render(t),o=this.renderTargetsVertical[c];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=a}_getSeparableBlurMaterial(t){let e=[],n=t/3;for(let a=0;a<t;a++)e.push(.39894*Math.exp(-.5*a*a/(n*n))/n);let i=[],r=[];for(let a=1;a<t;a+=2){let o=e[a],c=a+1<t?e[a+1]:0,h=o+c;i.push((a*o+(a+1)*c)/h),r.push(h)}return new _e({defines:{KERNEL_PAIRS:i.length},uniforms:{colorTexture:{value:null},invSize:{value:new Nt(.5,.5)},direction:{value:new Nt(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:i},gaussianWeights:{value:r}},vertexShader:`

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

				}`})}_getCompositeMaterial(t){return new _e({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};Ur.BlurDirectionX=new Nt(1,0);Ur.BlurDirectionY=new Nt(0,1);var ro={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var th=class extends Wn{constructor(){super(),this.isOutputPass=!0,this.uniforms=Ki.clone(ro.uniforms),this.material=new dr({name:ro.name,uniforms:this.uniforms,vertexShader:ro.vertexShader,fragmentShader:ro.fragmentShader}),this._fsQuad=new bs(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},ie.getTransfer(this._outputColorSpace)===me&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===_a?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===va?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===ya?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Ns?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===ba?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Sa?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Ma&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var My={uniforms:{tDiffuse:{value:null},uTime:{value:0},uVignette:{value:.32},uGrain:{value:.035},uSat:{value:1.08},uCA:{value:.0012},uTint:{value:new B(1,1,1)},uWetLens:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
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
    }`},eh=class{constructor(t){let e=new lc({canvas:t,antialias:!1,powerPreference:"high-performance",stencil:!1});e.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),e.setSize(window.innerWidth,window.innerHeight,!1),e.outputColorSpace=Ge,e.toneMapping=Ns,e.toneMappingExposure=1,e.shadowMap.enabled=!0,e.shadowMap.type=gl,e.localClippingEnabled=!1,this.r=e,this.quality={scale:1,reflections:!0,shadows:!0,bloom:!0,lights:10,reflScale:.5},this.reflPlane=new kn(new B(0,1,0),-.18),this.reflCam=new hn,this.reflCam.layers.set(no),this.reflRT=new Ve(16,16,{type:$e,samples:0}),this.reflRT.texture.generateMipmaps=!1,this.dummyRefl=new Bi(new Uint8Array([10,12,18,255]),1,1),this.dummyRefl.needsUpdate=!0,Bt.uRefl.value=this.dummyRefl,this.lights=[],this.lightScale=1.5}init(t,e){this.scene=t,this.camera=e;let n=this.r.getDrawingBufferSize(new Nt),i=new Ve(n.x,n.y,{type:$e,samples:4});this.composer=new jc(this.r,i),this.renderPass=new Qc(t,e),this.composer.addPass(this.renderPass),this.bloom=new Ur(new Nt(n.x/2,n.y/2),.45,.38,.9),this.composer.addPass(this.bloom),this.grade=new Or(My),this.composer.addPass(this.grade),this.composer.addPass(new th);for(let r=0;r<12;r++){let a=new da(16777215,0,10,2);a.castShadow=!1,t.add(a),this.lights.push(a)}this.resize()}resize(){let t=window.innerWidth,e=window.innerHeight;this.r.setPixelRatio(Math.min(window.devicePixelRatio||1,2)*this.quality.scale),this.r.setSize(t,e,!1);let n=this.r.getDrawingBufferSize(new Nt);this.composer&&(this.composer.setPixelRatio(1),this.composer.setSize(n.x,n.y),this.bloom.setSize(n.x/2,n.y/2)),this.reflRT.setSize(Math.max(16,Math.floor(n.x*this.quality.reflScale)),Math.max(16,Math.floor(n.y*this.quality.reflScale))),this.camera&&(this.camera.aspect=t/e,this.camera.updateProjectionMatrix())}updateLights(t,e,n,i){let r=this.quality.lights,a=e.position.x,o=e.position.z,c=[];if(n>.05&&r>0)for(let h of t){if(!h.always&&h.thr>i)continue;let u=h.x-a,f=h.z-o,l=u*u+f*f;if(l>8100)continue;let d=l/(h.i*h.range);if(c.length<r)c.push([d,h]),c.length===r&&c.sort((m,p)=>m[0]-p[0]);else if(d<c[r-1][0]){let m=r-1;for(;m>0&&c[m-1][0]>d;)c[m]=c[m-1],m--;c[m]=[d,h]}}for(let h=0;h<this.lights.length;h++){let u=this.lights[h],f=c[h];if(!f||h>=r){u.intensity=0,u.visible=!1;continue}let l=f[1];u.visible=!0,u.position.set(l.x,l.y-.15,l.z),u.color.setRGB(l.r,l.g,l.b);let d=l.always?Math.max(.35,n):n;u.intensity=l.i*this.lightScale*d,u.distance=l.range*1.5,u.decay=2}}renderReflection(t){if(!this.quality.reflections){Bt.uReflOn.value=0;return}let e=this.camera,n=this.reflCam;n.copy(e,!1),n.layers.set(no);let i=0;n.position.set(e.position.x,2*i-e.position.y,e.position.z);let r=new B;e.getWorldDirection(r);let a=e.position.clone().add(r);a.y=2*i-a.y;let o=new B(0,1,0).applyQuaternion(e.quaternion);o.y=-o.y,n.up.copy(o),n.lookAt(a),n.far=900,n.updateProjectionMatrix(),n.updateMatrixWorld();let c=Bt.uReflMat.value;c.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),c.multiply(n.projectionMatrix).multiply(n.matrixWorldInverse);let h=this.r;Bt.uRefl.value=this.dummyRefl,Bt.uReflOn.value=0;let u=this.scene.fog;h.clippingPlanes=[this.reflPlane];let f=h.shadowMap.autoUpdate;h.shadowMap.autoUpdate=!1,h.setRenderTarget(this.reflRT),h.clear(),h.render(this.scene,n),h.setRenderTarget(null),h.shadowMap.autoUpdate=f,h.clippingPlanes=[],this.scene.fog=u,Bt.uRefl.value=this.reflRT.texture,Bt.uReflOn.value=1}render(t){this.grade.uniforms.uTime.value+=t,this.bloom.enabled=this.quality.bloom,this.r.shadowMap.enabled=this.quality.shadows,this.composer.render(t)}};var by=.32,nh=1.75,Jp=.5,ao=2.4,$p=6.2,Sy=9;function Ri(s,t,e,n,i=-t/2){let r=new fs(s,t,e);r.translate(0,i,0);let a=new Se(r,new ri({color:n,roughness:.85}));return a.castShadow=!0,a}function wy(s={}){let t=new en,e=new en;e.position.y=.95,t.add(e);let n=s.jacket||"#2a2f3a",i=s.pants||"#22252c",r=s.skin||"#e0b896",a=s.hair||"#1a1412",o=s.shoes||"#e8e8e8",c=new en;e.add(c);let h=Ri(.42,.56,.24,n,.28);c.add(h);let u=Ri(.34,.1,.12,n,.05);u.position.set(0,.52,-.12),c.add(u);let f=Ri(.1,.08,.1,r,.04);f.position.y=.56,c.add(f);let l=new en;l.position.y=.62,c.add(l),l.add(Ri(.22,.25,.24,r,.125));let d=Ri(.24,.12,.26,a,.06);d.position.y=.2,l.add(d);let m=Ri(.24,.16,.06,a,.08);m.position.set(0,.08,-.11),l.add(m);let p=(w,A,E,R,L,N)=>{let P=new en;P.position.set(w,A,0);let U=Ri(R,E/2,R,L);P.add(U);let G=new en;G.position.y=-E/2,P.add(G),G.add(Ri(R*.9,E/2,R*.9,L));let O=Ri(R*(N===o?1.05:.8),.1,N===o?R*1.9:R*.8,N,-.05);return O.position.set(0,-E/2,N===o?R*.4:0),G.add(O),{g:P,low:G}},x=p(-.27,.52,.62,.11,n,r),g=p(.27,.52,.62,.11,n,r);c.add(x.g,g.g);let _=p(-.11,0,.88,.15,i,o),v=p(.11,0,.88,.15,i,o);e.add(_.g,v.g);let y=Ri(.32,.38,.14,s.bag||"#3a4a3a",.19);y.position.set(0,.1,-.19),c.add(y);let b=new en,S=new Se(new Ls(.55,10,4,0,Math.PI*2,0,Math.PI*.42),new ri({color:"#e8f0f4",transparent:!0,opacity:.32,roughness:.1,side:bn,depthWrite:!1}));S.position.y=.55;let M=new Se(new la(.008,.008,.95,4),new ri({color:"#dddddd"}));return M.position.y=.1,b.add(S,M),b.position.set(.04,-.05,.12),g.low.add(b),b.visible=!1,{root:t,hips:e,torso:c,head:l,armL:x,armR:g,legL:_,legR:v,umb:b}}var ih=class{constructor(t,e,n){this.col=e,this.input=n,this.pos=new B(-578,.14,236),this.vel=new B,this.vy=0,this.grounded=!0,this.facing=0,this.yaw=Math.PI*.75,this.pitch=-.12,this.dist=4.2,this.fp=!1,this.phase=0,this.speed=0,this.char=wy(),t.add(this.char.root),this.camPos=new B,this.camDist=this.dist,this.inWater=0,this.umbrella="auto",this.stepEvent=0,this.noclip=!1}teleport(t,e){this.pos.set(t,0,e),this.pos.y=this.col.groundAt(t,e,200),this.pos.y>30&&(this.pos.y=this.col.groundAt(t,e,1)),this.vy=0,this.vel.set(0,0,0)}update(t,e,n){let i=this.input,r=i.consumeLook();this.yaw-=r.x*i.sens,this.pitch=Xt(this.pitch-r.y*i.sens*(i.invertY?-1:1),-1.35,1.2),this.dist=Xt(this.dist+i.consumeZoom()*.004,1.6,14),i.pressed("KeyV")&&(this.fp=!this.fp),i.pressed("KeyU")&&(this.umbrella=this.umbrella==="auto"?"off":this.umbrella==="off"?"on":"auto");let a=i.moveVec(),o=i.down("ShiftLeft")||i.down("ShiftRight")||i.gpRun,c=o&&i.down("ControlLeft"),h=a.len>.01?(c?Sy:o?$p:ao)*Math.min(1,a.len):0,u=-Math.sin(this.yaw),f=-Math.cos(this.yaw),l=-f,d=u,m=0,p=0;a.len>.01&&(m=(u*a.y+l*a.x)/a.len,p=(f*a.y+d*a.x)/a.len);let x=this.inWater>0?.45:1,g=this.grounded?12:3;if(this.vel.x=Ye(this.vel.x,m*h*x,1-Math.exp(-g*t)),this.vel.z=Ye(this.vel.z,p*h*x,1-Math.exp(-g*t)),a.len>.01){let b=Math.atan2(m,p)-this.facing;b=Math.atan2(Math.sin(b),Math.cos(b)),this.facing+=b*(1-Math.exp(-12*t))}i.pressed("Space")&&(this.grounded||this.inWater>0)&&(this.inWater>0&&this.tryClimbOut()||this.grounded&&(this.vy=5.2,this.grounded=!1));let _=Math.max(1,Math.ceil(Math.hypot(this.vel.x,this.vel.z)*t/.25)),v=t/_;for(let y=0;y<_;y++)this.step(v);this.speed=Math.hypot(this.vel.x,this.vel.z),this.animate(t,n),this.updateCamera(t,e)}step(t){let e=this.col,n=this.pos,i=n.x,r=n.z;n.x+=this.vel.x*t,n.z+=this.vel.z*t,this.noclip||(e.pushOut(n,n.y,nh,by,Jp),n.y<-1&&!e.inRiver(n.x,n.z)&&(e.inRiver(n.x,r)?n.z=r:e.inRiver(i,n.z)?n.x=i:(n.x=i,n.z=r)));let a=e.groundAt(n.x,n.z,n.y+Jp);if(this.grounded&&(a>=n.y-.6?(n.y=a,this.vy=0):this.grounded=!1),!this.grounded){if(this.vy-=18*t,n.y+=this.vy*t,this.vy>0){let o=e.ceilingAt(n.x,n.z,n.y+nh-.3);n.y+nh>o&&(n.y=o-nh,this.vy=0)}n.y<=a&&(n.y=a,this.vy=0,this.grounded=!0,this.landed=!0)}this.inWater=e.inRiver(n.x,n.z)&&n.y<ne.water?1:0,n.y<-20&&this.teleport(-578,236)}tryClimbOut(){let t=this.pos;for(let e=0;e<Math.PI*2;e+=Math.PI/8)for(let n of[1.2,2,2.8]){let i=t.x+Math.sin(e)*n,r=t.z+Math.cos(e)*n;if(!this.col.inRiver(i,r))return t.x=i+Math.sin(e)*.6,t.z=r+Math.cos(e)*.6,t.y=this.col.groundAt(t.x,t.z,2),this.vy=0,this.grounded=!0,!0}return!1}animate(t,e){let n=this.char;n.root.position.copy(this.pos),this.inWater&&(n.root.position.y=this.pos.y),n.root.rotation.y=this.facing;let i=this.speed,r=Xt((i-ao)/($p-ao),0,1),a=this.phase;this.phase+=t*(i>.1?Ye(7.5,11,r)*Math.min(1,i/ao)*.9:0),Math.floor(a/Math.PI)!==Math.floor(this.phase/Math.PI)&&this.grounded&&i>.3&&this.stepEvent++;let o=Xt(i/ao,0,1)*Ye(.55,.95,r),c=Math.sin(this.phase),h=!this.grounded;n.legL.g.rotation.x=h?-.6:c*o,n.legR.g.rotation.x=h?.3:-c*o,n.legL.low.rotation.x=h?.9:Math.max(0,-Math.cos(this.phase))*o*1.3,n.legR.low.rotation.x=h?.4:Math.max(0,Math.cos(this.phase))*o*1.3;let u=this.umbrella==="on"||this.umbrella==="auto"&&e>.15;n.umb.visible=u,n.armL.g.rotation.x=h?-2.4:-c*o*.9,n.armL.low.rotation.x=-.25-r*.9,u?(n.armR.g.rotation.x=-.9,n.armR.low.rotation.x=-.65,n.armR.g.rotation.z=.15):(n.armR.g.rotation.x=h?-2.4:c*o*.9,n.armR.low.rotation.x=-.25-r*.9,n.armR.g.rotation.z=0),n.umb.rotation.x=u?1.55:0,n.torso.rotation.x=r*.22,n.hips.position.y=.95+(i>.1?Math.abs(Math.cos(this.phase))*.05*o:Math.sin(performance.now()*.002)*.006),n.root.visible=!this.fp}updateCamera(t,e){let n=this.pos;if(this.fp){e.position.set(n.x,n.y+1.62+Math.sin(this.phase*2)*.03*Math.min(1,this.speed/3),n.z),e.rotation.set(this.pitch,this.yaw,0,"YXZ");return}let i=new B(n.x,n.y+1.55,n.z),r=Math.cos(this.yaw)*.35,a=-Math.sin(this.yaw)*.35;i.x+=r,i.z+=a;let o=Math.cos(this.pitch),c=new B(Math.sin(this.yaw)*o,-Math.sin(this.pitch),Math.cos(this.yaw)*o),h=this.col.ray(i.x,i.y,i.z,c.x,c.y,c.z,this.dist+.3)-.3;h=Math.max(.4,h),this.camDist=h<this.camDist?h:Ye(this.camDist,h,1-Math.exp(-4*t)),e.position.copy(i).addScaledVector(c,this.camDist),e.rotation.set(this.pitch,this.yaw,0,"YXZ"),this.char.root.visible=this.camDist>.7}},sh=class{constructor(t){this.keys=new Set,this.justPressed=new Set,this.lookX=0,this.lookY=0,this.zoom=0,this.sens=.0022,this.invertY=!1,this.locked=!1,this.enabled=!0,this.gpRun=!1,this.gpMove={x:0,y:0},addEventListener("keydown",e=>{this.enabled&&(this.keys.has(e.code)||this.justPressed.add(e.code),this.keys.add(e.code),["Space","ArrowUp","ArrowDown","Tab"].includes(e.code)&&e.preventDefault())}),addEventListener("keyup",e=>this.keys.delete(e.code)),addEventListener("blur",()=>this.keys.clear()),t.addEventListener("mousedown",()=>{this.enabled&&!this.locked&&t.requestPointerLock&&t.requestPointerLock()}),document.addEventListener("pointerlockchange",()=>{this.locked=document.pointerLockElement===t}),addEventListener("mousemove",e=>{this.locked&&(this.lookX+=e.movementX,this.lookY+=e.movementY)}),addEventListener("wheel",e=>{this.enabled&&(this.zoom+=e.deltaY)},{passive:!0})}down(t){return this.keys.has(t)}pressed(t){return this.justPressed.has(t)}endFrame(){this.justPressed.clear()}consumeLook(){let t={x:this.lookX,y:this.lookY};return this.lookX=0,this.lookY=0,t}consumeZoom(){let t=this.zoom;return this.zoom=0,t}moveVec(){let t=0,e=0;this.enabled&&((this.down("KeyW")||this.down("ArrowUp"))&&(e+=1),(this.down("KeyS")||this.down("ArrowDown"))&&(e-=1),(this.down("KeyD")||this.down("ArrowRight"))&&(t+=1),(this.down("KeyA")||this.down("ArrowLeft"))&&(t-=1),t+=this.gpMove.x,e+=this.gpMove.y);let n=Math.min(1,Math.hypot(t,e));return{x:t,y:e,len:n}}pollGamepad(t){let e=navigator.getGamepads?navigator.getGamepads():[],n=e&&[...e].find(a=>a);if(!n){this.gpMove.x=this.gpMove.y=0,this.gpRun=!1;return}let i=a=>Math.abs(a)<.15?0:a;this.gpMove.x=i(n.axes[0]),this.gpMove.y=-i(n.axes[1]),this.lookX+=i(n.axes[2])*900*t,this.lookY+=i(n.axes[3])*600*t,this.gpRun=n.buttons[10]&&n.buttons[10].pressed||n.buttons[7]&&n.buttons[7].value>.4;let r=(a,o)=>{let c=n.buttons[a],h=this["_gp"+a];this["_gp"+a]=c&&c.pressed,c&&c.pressed&&!h&&this.justPressed.add(o)};r(0,"Space"),r(3,"KeyV"),r(9,"Escape"),r(8,"KeyM")}};function uf(s,t){let e=s.scramble?90:60,n=(t+s.phase)%e,i={x:"r",z:"r",pedX:!1,pedZ:!1,scramble:!1,flash:!1,p:n};return n<24?i.x="g":n<27?i.x="y":n>=30&&n<54?i.z="g":n>=54&&n<57&&(i.z="y"),s.scramble?(i.scramble=n>=60&&n<84,i.pedX=i.pedZ=i.scramble,i.flash=n>=80&&n<84):(i.pedX=n>=30&&n<52,i.pedZ=n<22,i.flash=n>=18&&n<22||n>=48&&n<52),i}var rh=class{constructor(t,e=600){let n=new oa(.17,12),i=new ki({color:16777215,toneMapped:!1});this.mesh=new ur(n,i,e),this.mesh.instanceColor=new cs(new Float32Array(e*3),3),this.mesh.frustumCulled=!1,this.mesh.count=0,this.mesh.layers.enable(1),t.add(this.mesh);let r=new Gi(.3,.26);this.ped=new ur(r,new ki({color:16777215,toneMapped:!1}),e),this.ped.instanceColor=new cs(new Float32Array(e*3),3),this.ped.frustumCulled=!1,this.ped.count=0,t.add(this.ped),this.max=e,this.m4=new de,this.q=new Jn,this.v=new B,this.s=new B(1,1,1),this.Y=new B(0,1,0),this.cG=new ft(.1,2.6,1.6),this.cY=new ft(3,1.9,.1),this.cR=new ft(3.2,.12,.08)}update(t,e,n){let i=0,r=0;for(let a of t){if(Math.abs(a.x-n.x)>180||Math.abs(a.z-n.z)>180)continue;let o=uf(a.node,e),c=Math.cos(a.yaw),h=Math.sin(a.yaw);if(this.q.setFromAxisAngle(this.Y,a.yaw),a.kind==="car"&&i<this.max){let u=a.axis==="x"?o.x:o.z,f=u==="g"?-.65:u==="y"?0:.65,l=u==="g"?this.cG:u==="y"?this.cY:this.cR;this.v.set(a.x+f*c+.02*h,a.y,a.z-f*h+.02*c),this.m4.compose(this.v,this.q,this.s),this.mesh.setMatrixAt(i,this.m4),this.mesh.setColorAt(i,l),i++}else if(a.kind==="ped"&&r<this.max){let u=a.axis==="z"?o.pedX:o.pedZ,f=o.flash&&Math.floor(e*3)%2===0,l=u?.2:.6,d=u?f?new ft(0,0,0):this.cG:this.cR;this.v.set(a.x+.36*h,a.y+l,a.z+.36*c),this.m4.compose(this.v,this.q,this.s),this.ped.setMatrixAt(r,this.m4),this.ped.setColorAt(r,d),r++}}this.mesh.count=i,this.ped.count=r,this.mesh.instanceMatrix.needsUpdate=!0,this.ped.instanceMatrix.needsUpdate=!0,this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0),this.ped.instanceColor&&(this.ped.instanceColor.needsUpdate=!0)}};var Ie=s=>document.getElementById(s),df=-1260,pf=-1260,Ty=2320,Ey=2520,De=.8,Ay={towers:"#2b3550",office:"#2c3346",neon:"#3a2a44",entertainment:"#44283c",upscale:"#3a3546",mixed:"#2e3040",residential:"#2a2e36",oldtown:"#3a3028",harbor:"#26313a",park:"#1f3a2a"},ah=class{constructor(t){this.g=t,this.mapCanvas=document.createElement("canvas"),this.lastDistrict=null,this.toastT=0,this.open=null,this.mini=Ie("minimap"),this.miniCtx=this.mini.getContext("2d"),this.big=Ie("mapcanvas"),this.bigCtx=this.big.getContext("2d"),this.mapView={x:-300,z:0,zoom:.45},this.wire()}renderMap(t){let e=this.mapCanvas;e.width=Math.round(Ty*De),e.height=Math.round(Ey*De);let n=e.getContext("2d"),i=o=>(o-df)*De,r=o=>(o-pf)*De;n.fillStyle="#0b1220",n.fillRect(0,0,e.width,e.height),n.fillStyle="#151a24",n.fillRect(i(le.x0-40),r(le.z0-40),(le.coastX-le.x0+40)*De,(le.z1-le.z0+80)*De),n.fillStyle="#0d2236",n.fillRect(i(le.coastX),0,e.width,e.height),n.fillStyle="#3a4152";for(let o of t.roads)n.fillRect(i(o.x0),r(o.z0),(o.x1-o.x0)*De,(o.z1-o.z0)*De);for(let o of t.blocks)n.fillStyle=o.type==="park"||o.type==="pocketpark"?"#1d4430":o.type==="temple"?"#3a3326":Ay[o.dtype]||"#2a2e36",n.fillRect(i(o.x0),r(o.z0),(o.x1-o.x0)*De,(o.z1-o.z0)*De);for(let o of t.buildings)for(let c of o.shells){let h=c.y1,u=Math.min(1,h/120);n.fillStyle=`rgb(${70+u*60},${78+u*60},${96+u*70})`,n.fillRect(i(c.x0),r(c.z0),Math.max(1,(c.x1-c.x0)*De),Math.max(1,(c.z1-c.z0)*De))}n.fillStyle="#c8a24a";for(let o of t.roads)o.kind==="arterial"&&(o.axis==="x"?n.fillRect(i(o.x0),r(o.c)-1.5,(o.x1-o.x0)*De,3):n.fillRect(i(o.c)-1.5,r(o.z0),3,(o.z1-o.z0)*De));n.strokeStyle="#2a6a9a",n.lineWidth=18*De,n.lineJoin="round",n.lineCap="round",n.beginPath(),t.river.pts.forEach((o,c)=>c?n.lineTo(i(o[0]),r(o[1])):n.moveTo(i(o[0]),r(o[1]))),n.stroke(),n.strokeStyle="#6abf3a",n.lineWidth=4,n.beginPath(),t.rail.pts.forEach((o,c)=>c?n.lineTo(i(o[0]),r(o[1])):n.moveTo(i(o[0]),r(o[1]))),n.closePath(),n.stroke(),n.font='bold 22px "Hiragino Sans", "Noto Sans JP", sans-serif',n.textAlign="center";for(let o of t.stations)n.fillStyle="#fff",n.strokeStyle="#6abf3a",n.lineWidth=4,n.beginPath(),n.arc(i(o.x),r(o.z),9,0,Math.PI*2),n.fill(),n.stroke(),n.fillStyle="#b8f0a0",n.fillText(o.jp+"\u99C5",i(o.x),r(o.z)-16);for(let o of t.districts)n.fillStyle="rgba(255,255,255,0.85)",n.font='bold 30px "Hiragino Sans", "Noto Sans JP", sans-serif',n.fillText(o.jp,i(o.x),r(o.z)),n.fillStyle="rgba(255,190,220,0.8)",n.font='600 16px -apple-system, "Helvetica Neue", sans-serif',n.fillText(o.name.toUpperCase(),i(o.x),r(o.z)+22);let a=(o,c,h,u)=>{n.fillStyle=u,n.beginPath(),n.arc(i(o),r(c),7,0,Math.PI*2),n.fill(),n.font="600 15px -apple-system, sans-serif",n.fillStyle=u,n.fillText(h,i(o),r(c)+24)};for(let o of t.specials){let c=o.block,h=(c.x0+c.x1)/2,u=(c.z0+c.z1)/2;o.kind==="yoyogi"&&a(h,c.z0+80,"\u26E9 Shrine","#ffb070"),o.kind==="shiba"&&a(c.x1-124,c.z0+144,"\u{1F5FC} Tower","#ff7040"),o.kind==="asakusa"&&a(h+12,u,"\u534D Temple","#ffb070")}a(-600,220,"Scramble","#ff6ab8"),this.mapImg=e}drawMini(t,e,n){let i=this.mini,r=this.miniCtx,a=i.width,o=i.height;r.save(),r.clearRect(0,0,a,o),r.beginPath(),r.arc(a/2,o/2,a/2-2,0,Math.PI*2),r.clip(),r.fillStyle="#0b1220",r.fillRect(0,0,a,o),r.translate(a/2,o/2),r.rotate(n);let c=1.6;r.scale(c,c),r.drawImage(this.mapImg,-(t-df)*De,-(e-pf)*De),r.restore(),r.save(),r.translate(a/2,o/2),r.rotate(n-this.g.player.facing+Math.PI),r.fillStyle="#ff4fa0",r.strokeStyle="#fff",r.lineWidth=2,r.beginPath(),r.moveTo(0,-9),r.lineTo(6,7),r.lineTo(0,3),r.lineTo(-6,7),r.closePath(),r.fill(),r.stroke(),r.restore(),r.save(),r.translate(a/2,o/2),r.rotate(n),r.fillStyle="#fff",r.font="bold 13px -apple-system, sans-serif",r.textAlign="center",r.fillText("N",0,-o/2+16),r.restore(),r.strokeStyle="rgba(255,255,255,0.35)",r.lineWidth=2,r.beginPath(),r.arc(a/2,o/2,a/2-2,0,Math.PI*2),r.stroke()}drawBig(){let t=this.big,e=t.getBoundingClientRect(),n=Math.min(2,window.devicePixelRatio||1);t.width!==Math.round(e.width*n)&&(t.width=Math.round(e.width*n),t.height=Math.round(e.height*n));let i=this.bigCtx,r=this.mapView;i.setTransform(1,0,0,1,0,0),i.fillStyle="#0b1220",i.fillRect(0,0,t.width,t.height);let a=r.zoom*n;i.setTransform(a,0,0,a,t.width/2-(r.x-df)*De*a,t.height/2-(r.z-pf)*De*a),i.drawImage(this.mapImg,0,0);let o=this.g.player.pos;i.setTransform(1,0,0,1,0,0);let c=t.width/2+(o.x-r.x)*De*a,h=t.height/2+(o.z-r.z)*De*a;if(i.fillStyle="#ff4fa0",i.strokeStyle="#fff",i.lineWidth=3*n,i.beginPath(),i.arc(c,h,8*n,0,Math.PI*2),i.fill(),i.stroke(),this.hoverWorld){i.fillStyle="rgba(255,255,255,0.9)",i.font=`${13*n}px -apple-system, sans-serif`;let u=this.g.city.districtAt(this.hoverWorld.x,this.hoverWorld.z);i.fillText(`${u.jp}  ${u.name}  \u2014 click to travel`,this.hoverPx.x*n+14,this.hoverPx.y*n-10)}}screenToWorld(t,e){let n=this.big,i=n.getBoundingClientRect(),r=this.mapView,a=r.zoom;return{x:r.x+(t-i.width/2)/(De*a),z:r.z+(e-i.height/2)/(De*a)}}update(t){let e=this.g,n=e.player.pos;Ie("clock").textContent=e.tod.label();let i={clear:"\u2600\uFE0E Clear",cloudy:"\u2601\uFE0E Cloudy",rain:"\u2602 Rain",storm:"\u26C8 Storm",mist:"\u3030 Mist",drizzle:"\u2602 Drizzle"}[e.weather.state];Ie("weather").textContent=e.tod.night>.5&&e.weather.state==="clear"?"\u263E Clear":i;let r=e.city.districtAt(n.x,n.z);if(r!==this.lastDistrict){this.lastDistrict=r,Ie("dname-jp").textContent=r.jp,Ie("dname-en").textContent=r.name;let a=Ie("district");a.classList.remove("show"),a.offsetWidth,a.classList.add("show")}this.frame||(this.frame=0),this.frame++%2===0&&this.drawMini(n.x,n.z,e.player.yaw),this.open==="map"&&this.drawBig(),Ie("fps").textContent=e.fpsText||""}show(t){this.open=t;for(let n of["pause","map","settings","controls"])Ie(n).classList.toggle("open",n===t);let e=!!t;this.g.input.enabled=!e,e&&document.pointerLockElement&&document.exitPointerLock(),this.g.paused=t==="pause"||t==="settings"||t==="controls",t==="map"&&(this.mapView.x=this.g.player.pos.x,this.mapView.z=this.g.player.pos.z),t==="settings"&&this.syncSettings()}wire(){let t=this.g;addEventListener("keydown",a=>{if(t.started){if(a.code==="Escape")a.preventDefault(),this.show(this.open?null:"pause");else if(a.code==="KeyM")this.show(this.open==="map"?null:this.open?this.open:"map");else if(a.code==="KeyP"&&!this.open)document.body.classList.toggle("photo");else if(a.code==="KeyH"&&!this.open)Ie("help").classList.toggle("hidden");else if(a.code==="KeyT"&&!this.open)t.tod.hours=(t.tod.hours+1)%24;else if(a.code==="KeyR"&&!this.open){let o=Kp,c=o.indexOf(t.weather.state);t.weather.set(o[(c+1)%o.length]),this.toast("Weather: "+t.weather.state)}}}),Ie("btn-resume").onclick=()=>this.show(null),Ie("btn-map").onclick=()=>this.show("map"),Ie("btn-settings").onclick=()=>this.show("settings"),Ie("btn-controls").onclick=()=>this.show("controls"),Ie("btn-update").onclick=()=>t.updater.check(!0);for(let a of document.querySelectorAll("[data-back]"))a.onclick=()=>this.show("pause");Ie("map-close").onclick=()=>this.show(null);let e=this.big,n=null;e.addEventListener("mousedown",a=>{n={x:a.clientX,y:a.clientY,vx:this.mapView.x,vz:this.mapView.z,moved:!1}}),addEventListener("mouseup",a=>{if(n&&!n.moved&&this.open==="map"&&a.target===e){let o=e.getBoundingClientRect(),c=this.screenToWorld(a.clientX-o.left,a.clientY-o.top);t.travel(c.x,c.z),this.show(null)}n=null}),e.addEventListener("mousemove",a=>{let o=e.getBoundingClientRect();if(this.hoverPx={x:a.clientX-o.left,y:a.clientY-o.top},this.hoverWorld=this.screenToWorld(this.hoverPx.x,this.hoverPx.y),n){let c=a.clientX-n.x,h=a.clientY-n.y;Math.abs(c)+Math.abs(h)>4&&(n.moved=!0),this.mapView.x=n.vx-c/(De*this.mapView.zoom),this.mapView.z=n.vz-h/(De*this.mapView.zoom)}}),e.addEventListener("wheel",a=>{a.preventDefault(),this.mapView.zoom=Math.max(.2,Math.min(3,this.mapView.zoom*Math.exp(-a.deltaY*.0015)))},{passive:!1});let i=t.settings,r=(a,o,c,h="range")=>{let u=Ie(a),f=Ie(a+"-v"),l=()=>{let d=h==="check"?u.checked:h==="select"?u.value:parseFloat(u.value);i[o]=d,f&&(f.textContent=h==="range"?Math.round(d*100)/100:""),c&&c(d),t.saveSettings()};u.addEventListener("input",l),u.addEventListener("change",l)};r("s-preset","preset",a=>t.applyPreset(a),"select"),r("s-scale","scale",()=>t.applySettings()),r("s-shadows","shadows",()=>t.applySettings(),"check"),r("s-refl","reflections",()=>t.applySettings(),"check"),r("s-bloom","bloom",()=>t.applySettings(),"check"),r("s-lights","lights",()=>t.applySettings()),r("s-fov","fov",()=>t.applySettings()),r("s-sens","sens",()=>t.applySettings()),r("s-invert","invertY",()=>t.applySettings(),"check"),r("s-volume","volume",()=>t.applySettings()),r("s-timespeed","timeSpeed",()=>t.applySettings()),r("s-draw","draw",()=>t.applySettings()),Ie("s-time").addEventListener("input",a=>{t.tod.hours=parseFloat(a.target.value)}),Ie("s-weather").addEventListener("change",a=>{let o=a.target.value;o==="auto"?t.weather.auto=!0:(t.weather.auto=!1,t.weather.set(o))}),Ie("s-fps").addEventListener("change",a=>{i.showFps=a.target.checked,Ie("fps").style.display=i.showFps?"block":"none",t.saveSettings()})}syncSettings(){let t=this.g.settings,e=(n,i,r="range")=>{let a=Ie(n);if(!a)return;r==="check"?a.checked=!!i:a.value=i;let o=Ie(n+"-v");o&&r==="range"&&(o.textContent=Math.round(i*100)/100)};e("s-preset",t.preset,"select"),e("s-scale",t.scale),e("s-shadows",t.shadows,"check"),e("s-refl",t.reflections,"check"),e("s-bloom",t.bloom,"check"),e("s-lights",t.lights),e("s-fov",t.fov),e("s-sens",t.sens),e("s-invert",t.invertY,"check"),e("s-volume",t.volume),e("s-timespeed",t.timeSpeed),e("s-draw",t.draw),e("s-time",this.g.tod.hours),Ie("s-weather").value=this.g.weather.auto?"auto":this.g.weather.state,Ie("s-fps").checked=!!t.showFps}toast(t){let e=Ie("toast");e.textContent=t,e.classList.remove("show"),e.offsetWidth,e.classList.add("show")}};var Ry="6nmsb4mvzs-ui/tokyioghol",Cy=`https://raw.githubusercontent.com/${Ry}/main/version.json`,oh=class{constructor(t){this.hud=t,this.local=window.TOKYO_BUILD||{version:"dev",build:0},this.remote=null,this.dismissed=!1;let e=document.getElementById("version");e&&(e.textContent=`v${this.local.version} (build ${this.local.build})`),document.getElementById("upd-close").onclick=()=>{this.dismissed=!0,document.getElementById("update").classList.remove("show")}}start(){this.check(!1),setInterval(()=>this.check(!1),600*1e3)}async check(t){try{let e=await fetch(Cy+"?t="+Date.now(),{cache:"no-store"});if(!e.ok)throw new Error("HTTP "+e.status);let n=await e.json();this.remote=n,(n.build||0)>(this.local.build||0)?this.show(n):t&&this.hud.toast(`You're up to date \u2014 v${this.local.version}`)}catch{t&&this.hud.toast("Could not reach GitHub to check for updates")}}show(t){if(this.dismissed)return;let e=document.getElementById("update");document.getElementById("upd-title").textContent=`Update available: v${t.version}`;let n=document.getElementById("upd-notes");n.innerHTML="";for(let i of(t.notes||[]).slice(0,6)){let r=document.createElement("li");r.textContent=i,n.appendChild(r)}e.classList.add("show")}};var lh=class{constructor(){this.ctx=null,this.volume=.8,this.lastStep=0,this.chirpT=0,this.crowT=8,this.bugT=0}start(){if(this.ctx){this.ctx.state==="suspended"&&this.ctx.resume();return}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e=this.ctx=new t;this.master=e.createGain(),this.master.gain.value=this.volume;let n=e.createDynamicsCompressor();this.master.connect(n),n.connect(e.destination);let i=e.sampleRate*2,r=e.createBuffer(1,i,e.sampleRate),a=r.getChannelData(0),o=0;for(let m=0;m<i;m++)a[m]=Math.random()*2-1;this.noise=r;let c=e.createBuffer(1,i,e.sampleRate),h=c.getChannelData(0);for(let m=0;m<i;m++)o=(o+.02*(Math.random()*2-1))/1.02,h[m]=o*3.5;this.brown=c;let u=(m,p,x)=>{let g=e.createBufferSource();g.buffer=m,g.loop=!0;let _=g;for(let y of p)_.connect(y),_=y;let v=e.createGain();return v.gain.value=x,_.connect(v),v.connect(this.master),g.start(),v},f=(m,p=.7)=>{let x=e.createBiquadFilter();return x.type="lowpass",x.frequency.value=m,x.Q.value=p,x},l=m=>{let p=e.createBiquadFilter();return p.type="highpass",p.frequency.value=m,p},d=(m,p)=>{let x=e.createBiquadFilter();return x.type="bandpass",x.frequency.value=m,x.Q.value=p,x};this.traffic=u(this.brown,[f(260)],0),this.hum=u(this.brown,[f(900),l(120)],0),this.rainG=u(this.noise,[l(700),f(7e3)],0),this.rainHeavy=u(this.brown,[f(1200)],0),this.wind=u(this.noise,[d(500,.6)],0),this.lp=f,this.bp=d,this.hp=l}setVolume(t){this.volume=t,this.master&&(this.master.gain.value=t)}burst(t,e,n,i,r="bandpass",a=0){let o=this.ctx,c=o.createBufferSource();c.buffer=this.noise;let h=o.createBiquadFilter();h.type=r,h.frequency.value=t,h.Q.value=e;let u=o.createGain(),f=o.currentTime+a;u.gain.setValueAtTime(0,f),u.gain.linearRampToValueAtTime(i,f+.005),u.gain.exponentialRampToValueAtTime(1e-4,f+n),c.connect(h),h.connect(u),u.connect(this.master),c.start(f,Math.random()*1.5),c.stop(f+n+.05)}tone(t,e,n,i,r="sine",a=0){let o=this.ctx,c=o.createOscillator();c.type=r;let h=o.createGain(),u=o.currentTime+a;c.frequency.setValueAtTime(t,u),c.frequency.exponentialRampToValueAtTime(e,u+n),h.gain.setValueAtTime(0,u),h.gain.linearRampToValueAtTime(i,u+.01),h.gain.exponentialRampToValueAtTime(1e-4,u+n),c.connect(h),h.connect(this.master),c.start(u),c.stop(u+n+.05)}update(t,e){if(!this.ctx||this.ctx.state!=="running")return;let n=this.ctx,i=n.currentTime,r=e.player.pos,a=(f,l)=>f.gain.setTargetAtTime(l,i,.4),o=e.city.districtAt(r.x,r.z),c=o.type==="park",h={neon:1,entertainment:.9,towers:.8,office:.8,mixed:.7,upscale:.7,harbor:.5,oldtown:.5,residential:.35,park:.15}[o.type]||.5;a(this.traffic,.07*h*(1-e.tod.night*.35)),a(this.hum,(c?.01:.035)*(1-e.tod.night*.4));let u=e.player.umbrellaOpen?1.25:1;if(a(this.rainG,e.weather.rain*.22*u),a(this.rainHeavy,Math.max(0,e.weather.rain-.5)*.25),a(this.wind,(c?.03:.012)+e.weather.overcast*.02+(r.y>20?.06:0)),e.player.stepEvent!==this.lastStep){this.lastStep=e.player.stepEvent;let f=e.weather.wet,l=e.player.speed>4;this.burst(900+Math.random()*500,1.2,.08,l?.22:.13,"bandpass"),f>.3&&this.burst(3500+Math.random()*1500,.8,.12,.08*f,"bandpass")}if(e.player.landed&&(e.player.landed=!1,this.burst(500,1,.15,.3,"lowpass")),this.chirpT-=t,this.chirpT<=0){let f=null,l=45;for(let d of e.city.chunkAt(r.x,r.z).nodes)if(d.signal){let m=Math.hypot(d.x-r.x,d.z-r.z);m<l&&(l=m,f=d)}if(f){let d=uf(f,e.signalTime);if(d.pedX||d.pedZ){let p=(1-l/45)*.06;d.pedX&&!d.scramble?(this.tone(2900,2200,.09,p,"sine"),this.tone(2900,2200,.09,p,"sine",.13)):this.tone(1800,3200,.12,p,"sine"),this.chirpT=d.flash?.35:.9}else this.chirpT=.5}else this.chirpT=1}if(this.crowT-=t,this.crowT<=0&&(this.crowT=6+Math.random()*18,e.tod.night<.3&&e.weather.rain<.2)){let f=.05+Math.random()*.04;for(let l=0;l<2+(Math.random()*2|0);l++)this.tone(620,420,.28,f,"sawtooth",l*.42),this.burst(900,3,.25,f*.6,"bandpass",l*.42)}if(e.tod.night>.6&&e.weather.rain<.1&&(this.bugT-=t,this.bugT<=0)){this.bugT=.18+Math.random()*.3;let f=c?1:.25;this.tone(4200+Math.random()*600,4100,.05,.012*f,"sine")}e.weather.thunderAt!==void 0&&(e.weather.thunderAt-=t,e.weather.thunderAt<=0&&(e.weather.thunderAt=void 0,this.burst(90,.5,3.5,.7,"lowpass"),this.burst(160,.5,2,.4,"lowpass",.2)))}};var Ci=s=>document.getElementById(s),Iy=(s,t,e)=>Math.max(t,Math.min(e,s)),mf={low:{scale:.6,shadows:!1,reflections:!1,bloom:!0,lights:4,draw:170},medium:{scale:.75,shadows:!0,reflections:!0,bloom:!0,lights:6,draw:210},high:{scale:.85,shadows:!0,reflections:!0,bloom:!0,lights:10,draw:240},ultra:{scale:1,shadows:!0,reflections:!0,bloom:!0,lights:12,draw:290}},Py={preset:"high",...mf.high,fov:62,sens:1,invertY:!1,volume:.8,timeSpeed:1,showFps:!1},gf=class{constructor(){this.paused=!1,this.started=!1,this.settings={...Py,...this.loadJSON("tokyo.settings",{})}}loadJSON(t,e){try{return JSON.parse(localStorage.getItem(t))||e}catch{return e}}saveSettings(){try{localStorage.setItem("tokyo.settings",JSON.stringify(this.settings))}catch{}}progress(t,e){return Ci("load-bar").style.width=Math.round(t*100)+"%",e&&(Ci("load-text").textContent=e),new Promise(n=>requestAnimationFrame(()=>setTimeout(n,0)))}async init(){let t=(u,f,l)=>d=>this.progress(u+(f-u)*d,l);await this.progress(.01,"Waking up the city\u2026");let e=Ci("game");this.rnd=new eh(e);let n=this.rnd.r;if(!n.capabilities.isWebGL2)throw new Error("WebGL 2 is required");this.scene=new hr,this.scene.fog=new Qr(1053728,.0015),this.camera=new hn(this.settings.fov,innerWidth/innerHeight,.3,5600),this.camera.layers.enable(1),await this.progress(.03,"Painting textures\u2026");let i=await Md(n,t(.03,.18,"Painting textures\u2026"));Bt.uAlbedoArr.value=i.albedo,Bt.uEmissiveArr.value=i.emissive,await this.progress(.18,"Writing signs\u2026");let r=await Sd(n,t(.18,.3,"Writing signs\u2026"));this.atlas=r.texture,this.decals=wd(n),await this.progress(.3,"Planning streets\u2026"),this.city=wp(1337);let a=this.city.river.field,o=new Bi(a.tex,a.TW,a.TH,yr,wn);o.magFilter=Xe,o.minFilter=Xe,o.needsUpdate=!0,Bt.uRiverSdf.value=o,Bt.uRiverRect.value.set(a.x0,a.z0,a.w,a.h),await this.progress(.36,"Raising buildings\u2026"),this.collision=new Uc(this.city),this.world=new Xc(this.city,this.scene,this.collision,this.atlas,this.decals),await this.world.buildStatic(t(.36,.86,"Raising buildings\u2026")),await this.progress(.87,"Filling the river\u2026"),this.water=Yp(this.city,this.scene),this.screens=qp(this.city,this.scene,this.atlas),this.sky=new io(this.scene),this.tod=new qc,this.lighting=new Kc(this.scene),this.weather=new Jc(this.scene),this.input=new sh(e),this.player=new ih(this.scene,this.collision,this.input),this.signals=new rh(this.scene),await this.progress(.9,"Switching on the signals\u2026"),this.signalTime=0,this.rnd.init(this.scene,this.camera),this.hud=new ah(this),this.hud.renderMap(this.city),this.updater=new oh(this.hud),this.audio=new lh,this.pmrem=new br(n),this.envScene=new hr,this.envSky=new io(this.envScene),this.envSky.mesh.material=this.sky.mesh.material;let c=this.loadJSON("tokyo.state",null);c&&isFinite(c.x)?(this.player.teleport(c.x,c.z),this.tod.hours=c.hours,c.weather&&this.weather.set(c.weather,!0)):(this.player.teleport(-592,228),this.player.yaw=Math.PI*.25,this.player.pitch=-.22,this.player.dist=6),this.applySettings(),await this.progress(.93,"Lighting lanterns\u2026"),this.world.loadAround(this.player.pos.x,this.player.pos.z),this.player.teleport(this.player.pos.x,this.player.pos.z),this.tick(.016,!0),n.compile(this.scene,this.camera),await this.progress(1,"Ready"),addEventListener("resize",()=>this.rnd.resize()),this.updater.start(),Ci("loading").classList.add("done"),Ci("start").classList.add("open");let h=()=>{Ci("start").classList.remove("open"),this.started=!0,this.audio.start(),this.audio.setVolume(this.settings.volume),e.requestPointerLock&&e.requestPointerLock()};Ci("start").addEventListener("click",h,{once:!0}),setInterval(()=>this.saveState(),8e3),addEventListener("beforeunload",()=>this.saveState()),this.last=performance.now(),this.fpsAcc=0,this.fpsN=0,this.slowT=0,this.lightT=0,this.envT=99,requestAnimationFrame(u=>this.loop(u))}saveState(){if(this.player)try{localStorage.setItem("tokyo.state",JSON.stringify({x:this.player.pos.x,z:this.player.pos.z,hours:this.tod.hours,weather:this.weather.state}))}catch{}}applyPreset(t){mf[t]&&Object.assign(this.settings,mf[t]),this.settings.preset=t,this.applySettings(),this.hud&&this.hud.syncSettings()}applySettings(){let t=this.settings,e=this.rnd.quality,n=e.scale!==t.scale;e.scale=t.scale,e.shadows=t.shadows,e.reflections=t.reflections,e.bloom=t.bloom,e.lights=Math.round(t.lights),e.reflScale=t.preset==="ultra"?.6:t.preset==="high"?.5:.35,this.lighting.shadowsEnabled=t.shadows,n&&this.rnd.resize(),this.camera.fov=t.fov,this.camera.updateProjectionMatrix(),this.input.sens=.0022*t.sens,this.input.invertY=t.invertY,this.world.nearRadius=t.draw,Bt.uFadeFar.value=t.draw,this.world.closeRadius=Math.round(Iy(t.draw*.46,80,135)),Bt.uFadeClose.value=this.world.closeRadius,this.tod.speed=1/60*t.timeSpeed,this.audio&&this.audio.setVolume(t.volume),Ci("fps").style.display=t.showFps?"block":"none"}travel(t,e){let n=null,i=1/0;for(let r of this.city.nodes){let a=(r.x-t)**2+(r.z-e)**2;a<i&&(i=a,n=r)}n&&(t=n.x+n.wx/2+2.5,e=n.z+n.wz/2+2.5),Ke(this.city,t,e)<12&&(e-=20),this.world.loadAround(t,e),this.player.teleport(t,e),this.hud.toast(this.city.districtAt(t,e).jp+" \u2014 "+this.city.districtAt(t,e).name)}tick(t,e=!1){Bt.uTime.value+=t;let n=this.settings;if(!this.paused||e){this.tod.update(t);let r=Math.max(0,1-Ke(this.city,this.player.pos.x,this.player.pos.z)/60);this.weather.update(t,this.camera,this.tod,r,this.rnd.r.getPixelRatio()),this.player.update(t,this.camera,this.weather.rain),this.player.umbrellaOpen=this.player.char.umb.visible,this.signalTime+=t}if(this.debugCam){let r=this.debugCam;this.camera.position.set(r.x,r.y,r.z),this.camera.rotation.set(r.pitch,r.yaw,0,"YXZ")}this.world.update(this.camera.position.x,this.camera.position.z,e?1e9:4),this.lighting.update(this.tod,this.weather,this.sky,this.scene,this.player.pos,this.rnd.r),this.weather.flash>0&&(this.lighting.hemi.intensity+=this.weather.flash*3,Bt.uNight.value*=1-this.weather.flash*.5);let i=this.water.mat.uniforms;i.uSunDirW.value.copy(this.tod.sunDir.y>0?this.tod.sunDir:this.tod.moonDir),i.uSunColW.value.copy(this.lighting.sun.color).multiplyScalar(this.lighting.sun.intensity*.5),i.uSkyCol.value.copy(this.lighting.fogColor),this.sky.follow(this.camera),this.lightT-=t,(this.lightT<=0||e)&&(this.lightT=.15,this.rnd.updateLights(this.world.activeLights(),this.camera,Bt.uNight.value,Bt.uLamps.value)),this.signals.update(this.world.signals,this.signalTime,this.camera.position),this.envT+=t,(this.envT>4||e)&&(this.envT=0,this.envSky.mesh.position.set(0,0,0),this.envRT&&this.envRT.dispose(),this.envRT=this.pmrem.fromScene(this.envScene,.02,1,6e3),this.scene.environment=this.envRT.texture,this.scene.environmentIntensity=.6),this.camera.updateMatrixWorld(),this.rnd.renderReflection(this.world),this.rnd.render(t),this.hud.update(t),this.audio&&this.audio.update(t,this)}loop(t){requestAnimationFrame(n=>this.loop(n));let e=Math.min(.05,Math.max(.001,(t-this.last)/1e3));if(this.last=t,this.input.pollGamepad(e),this.tick(e),this.input.endFrame(),this.fpsAcc+=e,this.fpsN++,this.fpsAcc>1){let n=this.fpsN/this.fpsAcc;if(this.fpsText=Math.round(n)+" fps",this.fpsAcc=0,this.fpsN=0,this.started&&!this.paused&&n<26?this.slowT++:this.slowT=0,this.slowT>=6&&!this.settings.manual){let i=["ultra","high","medium","low"],r=i.indexOf(this.settings.preset);r>=0&&r<i.length-1&&(this.applyPreset(i[r+1]),this.saveSettings(),this.hud.toast("Graphics lowered to "+i[r+1]+" for smoother play")),this.slowT=0}}}},jp=new gf;window.game=jp;jp.init().catch(s=>{console.error(s),Ci("load-text").textContent="Something went wrong: "+(s&&s.message?s.message:s),Ci("loading").classList.add("error")});})();
