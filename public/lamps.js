// Light of the four big lamps, written again for speed. The formulas are those of three.js, with less than half of the work:
// - three.js turns the corners of a lamp twice, once for the gloss and once for the matt light. Here they are turned once
// - metal has no matt light, so that part is left out there
// - floor and wall (LAMP_NET, a net of small squares) change slowly from place to place. There the light is worked out at the corners of the net, not at every point: the matt light, and the gloss and the mirrored room for two roughnesses, between which every point picks its own
// - a light that is off (the pointer's, the stage's) costs nothing
import * as THREE from './lib/three.module.min.js';

const EDGES = /* glsl */`
vec3 lampEdge( const in vec3 a, const in vec3 b ) {
  float x = dot( a, b ), y = abs( x ), v = ( 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y ) / ( 3.4175940 + ( 4.1616724 + y ) * y );
  return cross( a, b ) * ( x > 0.0 ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v );
}
vec3 lampEdges( const in vec3 c, const in vec3 w, const in vec3 h ) {
  vec3 a = normalize( c + w - h ), b = normalize( c - w - h ), d = normalize( c - w + h ), e = normalize( c + w + h );
  return lampEdge( a, b ) + lampEdge( b, d ) + lampEdge( d, e ) + lampEdge( e, a );
}
#define LAMP_GLOSS( q ) vec3( t1.x * q.x + t1.z * q.z, q.y, t1.y * q.x + t1.w * q.z )
`, LIGHT = /* glsl */`
#ifdef LAMP_NET
varying vec3 vLampNet[ NUM_RECT_AREA_LIGHTS ]; vec3 lampNow;
#define NET_AT( r ) ( ( r - NET_A ) / ( NET_B - NET_A ) )
void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  reflectedLight.directSpecular += rectAreaLight.color * max( mix( lampNow.y, lampNow.z, NET_AT( material.roughness ) ), 0.0 ); reflectedLight.directDiffuse += rectAreaLight.color * material.diffuseColor * lampNow.x;
}
#else
void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  vec3 to = rectAreaLight.position - geometryPosition;
  if ( max( rectAreaLight.color.r, max( rectAreaLight.color.g, rectAreaLight.color.b ) ) <= 0.0 || dot( cross( rectAreaLight.halfWidth, rectAreaLight.halfHeight ), to ) < 0.0 ) return;
  vec3 T1 = normalize( geometryViewDir - geometryNormal * dot( geometryViewDir, geometryNormal ) );
  mat3 turn = transposeMat3( mat3( T1, - cross( geometryNormal, T1 ), geometryNormal ) );
  vec3 c = turn * to, w = turn * rectAreaLight.halfWidth, h = turn * rectAreaLight.halfHeight;
  vec2 uv = LTC_Uv( geometryNormal, geometryViewDir, material.roughness );
  vec4 t1 = textureLod( ltc_1, uv, 0.0 ), t2 = textureLod( ltc_2, uv, 0.0 );
  reflectedLight.directSpecular += rectAreaLight.color * ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y ) * LTC_ClippedSphereFormFactor( lampEdges( LAMP_GLOSS( c ), LAMP_GLOSS( w ), LAMP_GLOSS( h ) ) );
  if ( max( material.diffuseColor.r, max( material.diffuseColor.g, material.diffuseColor.b ) ) <= 0.0 ) return;
  vec3 lampArrow = lampEdges( to, rectAreaLight.halfWidth, rectAreaLight.halfHeight );
  float l = length( lampArrow );
  reflectedLight.directDiffuse += rectAreaLight.color * material.diffuseColor * max( ( l * l - dot( lampArrow, geometryNormal ) ) / ( l + 1.0 ), 0.0 );
}
#endif
`, NET = '\n#define NET_A 0.34\n#define NET_B 0.52\n', IF = '\n#if defined( LAMP_NET ) && NUM_RECT_AREA_LIGHTS > 0\n';
// at the corners of the net. x: matt light of a lamp, y and z: its gloss for the two roughnesses, on a surface that is no metal
const HEAD = NET + 'struct RectAreaLight { vec3 color; vec3 position; vec3 halfWidth; vec3 halfHeight; };\nuniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ]; uniform sampler2D ltc_1, ltc_2; varying vec3 vLampNet[ NUM_RECT_AREA_LIGHTS ];\n' + EDGES + /* glsl */`
float netSum( const in vec3 f, const in float z ) { float l = length( f ); return max( ( l * l + z ) / ( l + 1.0 ), 0.0 ); }
float netGloss( const in vec3 c, const in vec3 w, const in vec3 h, const in float roughness, const in float dotNV ) {
  vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) ) * ( 63.0 / 64.0 ) + 0.5 / 64.0; vec4 t1 = textureLod( ltc_1, uv, 0.0 ), t2 = textureLod( ltc_2, uv, 0.0 );
  vec3 f = lampEdges( LAMP_GLOSS( c ), LAMP_GLOSS( w ), LAMP_GLOSS( h ) ); return ( 0.04 * t2.x + 0.96 * t2.y ) * netSum( f, f.z );
}
`, CORNER = /* glsl */`
{ vec3 n = normalize( transformedNormal ), v = normalize( - mvPosition.xyz ), T1 = normalize( v - n * dot( v, n ) ), T2 = - cross( n, T1 ); float dotNV = clamp( dot( n, v ), 0.0, 1.0 );
  for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) { vec3 to = rectAreaLights[ i ].position - mvPosition.xyz, w = rectAreaLights[ i ].halfWidth, h = rectAreaLights[ i ].halfHeight; vLampNet[ i ] = vec3( 0.0 ); if ( dot( cross( w, h ), to ) < 0.0 ) continue;
    vec3 f = lampEdges( to, w, h ); vec3 c = vec3( dot( T1, to ), dot( T2, to ), dot( n, to ) ); w = vec3( dot( T1, w ), dot( T2, w ), dot( n, w ) ); h = vec3( dot( T1, h ), dot( T2, h ), dot( n, h ) );
    vLampNet[ i ] = vec3( netSum( f, - dot( f, n ) ), netGloss( c, w, h, NET_A, dotNV ), netGloss( c, w, h, NET_B, dotNV ) ); }
}
`;

/** The four lamps on the device (materials.js), which knows for every point how far it sees each of them.
 * The exact sum along the edges of a lamp is only needed where a shiny surface mirrors it. Everywhere else the sum over six points of the lamp (Gauss) gives the same light, to about a thousandth, for half the work.
 * To be put before the shader's main part (LAMP_PARS) and in place of three.js' loop over the lamps (LAMPS). */
export const LAMP_PARS = /* glsl */`
#if NUM_RECT_AREA_LIGHTS > 0
uniform vec4 uLamp[8];      // for each lamp: the way it shines and its size / the squares of its half width and half height (lampFaces)
// where the six points lie on each of the four lamps, as three pairs: along its width, along its height, how much each counts. The last lamp is a long strip
const vec3 SPOT_W[4] = vec3[4]( vec3( .7745967, .7745967, 0. ), vec3( .5773503 ), vec3( .5773503 ), vec3( .9324695, .6612094, .2386192 ) ), SPOT_H[4] = vec3[4]( vec3( .5773503, - .5773503, .5773503 ), vec3( .7745967, - .7745967, 0. ), vec3( .7745967, - .7745967, 0. ), vec3( 0. ) ), SPOT_K[4] = vec3[4]( vec3( .3536777, .3536777, .5658842 ), vec3( .3536777, .3536777, .5658842 ), vec3( .3536777, .3536777, .5658842 ), vec3( .2181371, .4593360, .5957665 ) );
const vec2 SPOT_FAR[4] = vec2[4]( vec2( 5.56, 12.5 ), vec2( 12.5, 5.56 ), vec2( 12.5, 5.56 ), vec2( 1.39, 50. ) );      // a lamp counts as far away while the squares of its half sizes, times these, stay below the square of its distance
// c: to the middle of the lamp, w and h: half of its width and height, sq: the squares of the three, wh: how far w and h lean together
vec3 lampFar( const in vec3 c, const in vec3 w, const in vec3 h, const in vec3 sq, const in float wh, const in int i ) {
  vec3 s = SPOT_W[ i ], t = SPOT_H[ i ], v = 2.0 * ( s * dot( c, w ) + t * dot( c, h ) ), u = sq.x + s * s * sq.y + t * t * sq.z + 2.0 * s * t * wh, uu = u * u, vv = v * v, e = uu - vv, r = SPOT_K[ i ] / ( e * e ), d = - 2.0 * u * v * r;
  return c * dot( uu + vv, r ) + w * dot( d, s ) + h * dot( d, t );
}
// the same sum as lampEdges, for all four edges at once
vec3 lampNear( const in vec3 c, const in vec3 w, const in vec3 h, const in vec3 sq, const in float wh ) {
  vec4 q = sq.x + sq.y + sq.z + 2.0 * ( dot( c, w ) * vec4( 1, - 1, - 1, 1 ) + dot( c, h ) * vec4( - 1, - 1, 1, 1 ) + wh * vec4( - 1, 1, - 1, 1 ) ), r = inversesqrt( q ); r *= r.yzwx;      // the corners: squares of their distances
  vec4 x = ( 0.5 * ( q + q.yzwx ) - 2.0 * sq.yzyz ) * r, y = abs( x ), k = 0.2499733 + y * ( - 0.1577495 + y * ( 0.1124235 + y * ( - 0.0625639 + y * 0.0170885 ) ) );      // cosine of the angle between two corners, and that angle / its sine / 2 pi
  if ( min( min( x.x, x.y ), min( x.z, x.w ) ) < 0.0 ) k = mix( 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - k, k, step( 0.0, x ) );
  k *= r; return 2.0 * ( ( k.x - k.z ) * cross( w, c ) + ( k.w - k.y ) * cross( h, c ) - ( k.x + k.y + k.z + k.w ) * cross( w, h ) );
}
#endif
`;
export const LAMPS = /* glsl */`{ vec3 n = geometryNormal, T1 = normalize( geometryViewDir - n * dot( geometryViewDir, n ) ), T2 = - cross( n, T1 ), gloss = vec3( 0.0 ), matt = vec3( 0.0 ); vec2 at = LTC_Uv( n, geometryViewDir, material.roughness ); vec4 t1 = textureLod( ltc_1, at, 0.0 ); vec2 t2 = textureLod( ltc_2, at, 0.0 ).xy; bool dull = max( material.diffuseColor.r, max( material.diffuseColor.g, material.diffuseColor.b ) ) > 0.0; float open_ = skyOpen(), part_ = ( 1.0 - open_ ) * min( 1.0, skyAmt * 7.0 );
  #ifdef QUICK
  for ( int i = 0; i < uLamps; i ++ ) {      // a compiler writes out a loop whose length it knows, round by round: quicker to draw, slower to build
  #else
  for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
  #endif
    vec4 face = uLamp[ i * 2 ]; vec3 to = rectAreaLights[ i ].position - geometryPosition; float side = dot( face.xyz, to ); if ( side <= 0.0 ) continue;
    vec3 sq = vec3( dot( to, to ), uLamp[ i * 2 + 1 ].xy ); float near = inversesqrt( sq.x ); vec3 dir = to * near; float sees = clamp( ( dot( dir, skyDir ) - skyCos + .45 ) * 2.1276596, 0.0, 1.0 ); sees = ( open_ + part_ * sees * sees * ( 3.0 - 2.0 * sees ) ) * smoothstep( 0.0, .30, side * near ); if ( sees <= 0.0 ) continue;      // as openSees( dir, .45 ). Seen from its side a lamp gives nothing: without this its light would stop at a hard line
    #ifdef GROOVES
    if ( grooved > 0.0 ) { n = across( geometryNormal, dir, geometryViewDir ); T1 = normalize( geometryViewDir - n * dot( geometryViewDir, n ) ); T2 = - cross( n, T1 ); at = LTC_Uv( n, geometryViewDir, material.roughness ); t1 = textureLod( ltc_1, at, 0.0 ); t2 = textureLod( ltc_2, at, 0.0 ).xy; }
    #endif
    vec3 w = rectAreaLights[ i ].halfWidth, h = rectAreaLights[ i ].halfHeight, X = T1 * t1.x + n * t1.z, Z = T1 * t1.y + n * t1.w, c = vec3( dot( X, to ), dot( T2, to ), dot( Z, to ) ), a = vec3( dot( X, w ), dot( T2, w ), dot( Z, w ) ), b = vec3( dot( X, h ), dot( T2, h ), dot( Z, h ) ), q = vec3( dot( c, c ), dot( a, a ), dot( b, b ) ), f, light = rectAreaLights[ i ].color * sees; side *= face.w;
    if ( max( q.y * SPOT_FAR[ i ].x, q.z * SPOT_FAR[ i ].y ) < q.x ) f = lampFar( c, a, b, q, dot( a, b ), i ) * ( side * ( t1.x * t1.w - t1.y * t1.z ) );
    else f = lampNear( c, a, b, q, dot( a, b ) );
    gloss += light * LTC_ClippedSphereFormFactor( f )
    #ifdef GROOVES
    * ( material.specularColor * ( t2.x - t2.y ) + t2.y )
    #endif
    ;
    if ( dull ) { f = lampFar( to, w, h, sq, 0.0, i ) * side; float l = length( f ); matt += light * max( ( l * l + dot( f, n ) ) / ( l + 1.0 ), 0.0 ); }
  }
  #ifndef GROOVES
  gloss *= material.specularColor * ( t2.x - t2.y ) + t2.y;
  #endif
  reflectedLight.directSpecular += gloss; reflectedLight.directDiffuse += matt * material.diffuseColor;
}`;
/** What LAMPS needs to know about the lamps, as this camera sees them, and the place for it. To be called before every picture. */
export const lampList = () => Array.from({length: 8}, () => new THREE.Vector4());
export function lampFaces(list, lights, cam) {
  lights.forEach((l, i) => { const w = l.width / 2, h = l.height / 2; X_.setFromMatrixColumn(l.matrixWorld, 0); Y_.setFromMatrixColumn(l.matrixWorld, 1); X_.cross(Y_).normalize().transformDirection(cam.matrixWorldInverse); list[i * 2].set(X_.x, X_.y, X_.z, w * h); list[i * 2 + 1].set(w * w, h * h, 0, 0); });
}
const X_ = new THREE.Vector3(), Y_ = new THREE.Vector3();

/** The picture of the room, read as three.js does it, with the side of the cube worked out once instead of once for each reading. */
export const ROOM = /* glsl */`
#ifdef ENVMAP_TYPE_CUBE_UV
vec3 roomSide( const in vec3 d ) { vec3 a = abs( d ); vec3 s = a.x > a.z && a.x > a.y ? vec3( vec2( d.x > 0.0 ? d.z : - d.z, d.y ) / a.x, d.x > 0.0 ? 0.0 : 3.0 ) : a.z >= a.x && a.z > a.y ? vec3( vec2( d.z > 0.0 ? - d.x : d.x, d.y ) / a.z, d.z > 0.0 ? 2.0 : 5.0 ) : vec3( vec2( - d.x, d.y > 0.0 ? - d.z : d.z ) / a.y, d.y > 0.0 ? 1.0 : 4.0 ); return vec3( s.xy * 0.5 + 0.5, s.z ); }
vec3 roomLevel( const in vec3 s, const in float mip ) { float size = exp2( max( mip, 4.0 ) ), low = step( 2.5, s.z ); return textureLod( envMap, ( s.xy * ( size - 2.0 ) + 1.0 + vec2( ( s.z - low * 3.0 ) * size + max( 4.0 - mip, 0.0 ) * 48.0, low * size + 4.0 * ( exp2( CUBEUV_MAX_MIP ) - size ) ) ) * vec2( CUBEUV_TEXEL_WIDTH, CUBEUV_TEXEL_HEIGHT ), 0.0 ).rgb; }
// the soft light from the side a point faces, as three.js' getIBLIrradiance
vec3 roomSoft( const in vec3 n ) { return PI * envMapIntensity * roomLevel( roomSide( inverseTransformDirection( n, viewMatrix ) ), -2.0 ); }
// what a surface mirrors, as three.js' getIBLRadiance
vec3 roomGloss( const in vec3 v, const in vec3 n, const in float roughness ) { vec3 s = roomSide( inverseTransformDirection( mix( reflect( - v, n ), n, roughness * roughness ), viewMatrix ) ); float mip = clamp( roughnessToMip( roughness ), -2.0, CUBEUV_MAX_MIP ), low = floor( mip ); return envMapIntensity * mix( roomLevel( s, low ), roomLevel( s, low + 1.0 ), mip - low ); }
#endif
`;
/** The place on that picture for the soft light from one direction of the room, for places that are the same all over a part. */
export function roomPlace(x, y, z, H = 1024) {
  const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z), [u, v, side] = a > c && a > b ? [(x > 0 ? z : -z) / a, y / a, x > 0 ? 0 : 3] : c >= a && c > b ? [(z > 0 ? -x : x) / c, y / c, z > 0 ? 2 : 5] : [-x / b, (y > 0 ? -z : z) / b, y > 0 ? 1 : 4], low = side > 2 ? 1 : 0, top = Math.log2(H) - 2;
  return [((u + 1) * 7 + 1 + (side - low * 3) * 16 + 6 * 48) / (3 * Math.max(2 ** top, 7 * 16)), ((v + 1) * 7 + 1 + low * 16 + 4 * (2 ** top - 16)) / H];
}

/** To be called before the first material is built. If three.js ever writes these parts differently, its own version stays. */
export function fastLamps() {
  const C = THREE.ShaderChunk, V = THREE.ShaderLib.physical, P = 'lights_physical_pars_fragment', B = 'lights_fragment_begin', s = C[P], a = s.indexOf('void RE_Direct_RectArea_Physical'), b = s.indexOf('#endif', a), pick = 'rectAreaLight = rectAreaLights[ i ];', call = /RE_Direct\( directLight,[^;]*;/;
  if (a < 0 || b < 0 || s.includes('lampEdges') || !C[B].includes(pick) || !V.vertexShader.includes('#include <worldpos_vertex>')) return;
  C[P] = s.slice(0, a) + NET + EDGES + LIGHT + s.slice(b);
  C[B] = C[B].replace(pick, pick + '\n#ifdef LAMP_NET\nlampNow = vLampNet[ i ];\n#endif\n');
  for (const k of ['pointLight', 'spotLight']) { const from = C[B].indexOf(`${k} = ${k}s[ i ];`), to = from < 0 ? -1 : C[B].slice(from).search(call); if (to < 0) continue; const end = C[B].indexOf(';', from + to) + 1, at = C[B].indexOf(';', from) + 1; C[B] = `${C[B].slice(0, at)}\n\t\tif ( ${k}.color.r + ${k}.color.g + ${k}.color.b > 0.0 ) {${C[B].slice(at, end)}\n\t\t}${C[B].slice(end)}`; }
  V.vertexShader = V.vertexShader.replace('#include <common>', '#include <common>' + IF + HEAD + '#endif\n').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>' + IF + CORNER + '#endif\n');
}

/** The mirrored room, the same way: the soft light a point of the net gets from it, and what it mirrors for the two roughnesses. s: as three.js hands it to onBeforeCompile. */
export function roomInNet(s) {
  const H = s.envMapCubeUVHeight, top = Math.log2(H) - 2;
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
#define ENVMAP_TYPE_CUBE_UV
#define CUBEUV_TEXEL_WIDTH ${1 / (3 * Math.max(2 ** top, 7 * 16))}
#define CUBEUV_TEXEL_HEIGHT ${1 / H}
#define CUBEUV_MAX_MIP ${top}.0
uniform sampler2D envMap; uniform float envMapIntensity; uniform mat3 envMapRotation; varying vec3 vRoom[ 3 ];
#include <cube_uv_reflection_fragment>
vec3 roomAt( const in vec3 d, const in float roughness ) { return textureCubeUV( envMap, envMapRotation * inverseTransformDirection( d, viewMatrix ), roughness ).rgb * envMapIntensity; }`)
    .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
{ vec3 n = normalize( transformedNormal ), r = reflect( normalize( mvPosition.xyz ), n ); vRoom[ 0 ] = PI * roomAt( n, 1.0 ); vRoom[ 1 ] = roomAt( normalize( mix( r, n, NET_A * NET_A ) ), NET_A ); vRoom[ 2 ] = roomAt( normalize( mix( r, n, NET_B * NET_B ) ), NET_B ); }`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRoom[ 3 ];').replace('#include <lights_fragment_maps>', 'iblIrradiance += vRoom[ 0 ]; radiance += max( mix( vRoom[ 1 ], vRoom[ 2 ], NET_AT( material.roughness ) ), 0.0 );');
}
