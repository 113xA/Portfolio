// The optic of a lamp, for both kinds of shader (materials.js and lean.js).
/** The front of a lamp is a moulded optic: small hexagonal cushions in the middle, rings like a prism around them. Moves the normal, in the space of the device. */
export const PRISM = /* glsl */`
{ float r = length(vLamp.xy), px = max(length(dFdx(vLamp.xy)),length(dFdy(vLamp.xy))); vec2 dir = vLamp.xy/max(r,1e-4), tilt = vec2(0.);
  float ring = (r-.0480)/.0106, step_ = fract(ring)-.5; tilt += dir*(step_*.62+.05)*smoothstep(.0476,.0484,r)*smoothstep(.1010,.1002,r)*smoothstep(.0050,.0022,px);
  vec2 q = vLamp.xy/.0125, s = vec2(1.,1.7320508), a = mod(q,s)-s*.5, b = mod(q-s*.5,s)-s*.5, c = dot(a,a) < dot(b,b) ? a : b; tilt += c*.85*smoothstep(.0484,.0476,r)*smoothstep(.0060,.0026,px);
  lampN = normalize(normalize(vNormal)*normalMatrix+vec3(tilt,0.)); normal = normalize(normalMatrix*lampN); }
`;
/** What is seen through that optic: the ray is bent at the front, meets the chip or the reflector behind it, and from there the chip once more or the room. The numbers are those of BOWL in lampset.js. */
export const INSIDE = /* glsl */`
{ const float K = .1246, C = .0442, CHIP = -.030, LIGHT = .0262;
  vec3 v = normalize(vViewPosition*normalMatrix), D = refract(-v, lampN, .667), p = vec3(vLamp.xy, vPart.z); D.z = min(D.z,-.05); float on = vLamp.z, day = 1.-uNight, px = max(length(dFdx(vLamp.xy)),length(dFdy(vLamp.xy)));
  float A = dot(D.xy,D.xy), B = 2.*dot(p.xy,D.xy)-K*D.z, E = dot(p.xy,p.xy)-K*(p.z+C), tb = A < 1e-4 ? -E/B : (-B+sqrt(max(B*B-4.*A*E,0.)))/(2.*A), tc = (CHIP-p.z)/D.z;
  vec3 room = getIBLIrradiance(normalize(normalMatrix*vec3(0.,0.,1.)))*RECIPROCAL_PI*skyAmt*mix(1.,3.2,uNight), light = vec3(1.,.90,.74)*mix(6.5,8.,uNight), seen; vec2 h = p.xy+D.xy*tc; float r = length(h);
  vec2 g = h/.0074+.5, e = abs(fract(g)-.5); float dies = mix(1.,smoothstep(.50,.34,max(e.x,e.y)),.34*smoothstep(.0052,.0020,px)), disc = smoothstep(LIGHT+.0008+px,LIGHT-.0008-px,r);
  vec3 plate = mix(vec3(.62,.61,.58)*mix(1.,.5,smoothstep(.032,.027,r)), vec3(.86,.47,.030)*dies, disc)*room*.75; plate += on*light*mix(vec3(.26,.24,.20), vec3((1.7+3.4*exp(-r*r*2400.))*dies), disc);
  vec3 q = p+D*tb; float a = atan(q.y,q.x)*24./PI2+.5, k = (length(q.xy)-.042)/.0128; vec2 f = vec2(fract(a),fract(k)); float ca = (floor(a))*PI2/24., cr = .042+(floor(k)+.5)*.0128;
  vec3 flat_ = normalize(vec3(-2.*cr*cos(ca),-2.*cr*sin(ca),K)), even = normalize(vec3(-2.*q.xy,K)), n = normalize(mix(flat_,even,.42)); vec3 R = reflect(D,n); float id = fract(sin(dot(vec2(floor(a),floor(k)),vec2(12.9898,78.233)))*43758.5453);
  vec3 Rs = reflect(D,normalize(mix(flat_,even,.85))); float tr2 = (CHIP-q.z)/min(Rs.z,-1e-3), near2 = length(q.xy+Rs.xy*tr2), hit = smoothstep(.02,-.08,Rs.z)*smoothstep(LIGHT*1.9,LIGHT*.7,near2); vec3 up = normalize(normalMatrix*(R.z < .08 ? normalize(vec3(R.xy,.08+abs(R.z)*.6)) : R));
  vec3 mirror = getIBLRadiance(up,up,.16+.10*id)*skyAmt*(.70+.30*id)*vec3(.93,.93,.92); mirror = mix(mirror, vec3(.86,.47,.030)*room*.9, hit*.85); mirror += on*light*(vec3(.098,.092,.079)*(.8+.4*id)+vec3(1.,.96,.88)*hit*(.55+.35*id));
  vec2 w = fwidth(vec2(a,k)); w = min(w,1.-w); vec2 line = smoothstep(.045+w*1.1,.02-w*.1,min(f,1.-f)); float lines = max(line.x,line.y)*smoothstep(.55,.18,max(w.x,w.y)); mirror *= 1.-mix(.34,.13,on)*lines; mirror += room*(.10+.22*id)*(1.-on); mirror *= mix(.55,1.,smoothstep(CHIP,.040,q.z));
  seen = tc < tb ? plate : mirror; seen += on*light*vec3(.042,.039,.032); float nv = clamp(dot(lampN,v),0.,1.), fres = .04+.96*pow(1.-nv,5.), rim = smoothstep(.0985,.1045,length(vLamp.xy));
  seen *= mix(1.,.40,rim); outgoingLight = outgoingLight*mix(1.,.55,on)+seen*(1.-fres)*.94+rim*(room*.25+on*vec3(1.,.86,.66)*.42); }
`;
