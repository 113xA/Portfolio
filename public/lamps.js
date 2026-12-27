// Light of the four big lamps, written again for speed. The formulas are those of three.js, with less than half of the work:
// - three.js turns the corners of a lamp twice, once for the gloss and once for the matt light. Here they are turned once
// - metal has no matt light, so that part is left out there
// - the matt light needs one arrow for each lamp that depends on the place alone. On floor and wall (LAMP_NET, a net of small squares) it is worked out at the corners of the net, not at every point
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
`, LIGHT = /* glsl */`
void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  vec3 to = rectAreaLight.position - geometryPosition;
  if ( max( rectAreaLight.color.r, max( rectAreaLight.color.g, rectAreaLight.color.b ) ) <= 0.0 || dot( cross( rectAreaLight.halfWidth, rectAreaLight.halfHeight ), to ) < 0.0 ) return;
  vec3 T1 = normalize( geometryViewDir - geometryNormal * dot( geometryViewDir, geometryNormal ) );
  mat3 turn = transposeMat3( mat3( T1, - cross( geometryNormal, T1 ), geometryNormal ) );
  vec3 c = turn * to, w = turn * rectAreaLight.halfWidth, h = turn * rectAreaLight.halfHeight;
  vec2 uv = LTC_Uv( geometryNormal, geometryViewDir, material.roughness );
  vec4 t1 = textureLod( ltc_1, uv, 0.0 ), t2 = textureLod( ltc_2, uv, 0.0 );
  #define LAMP_GLOSS( q ) vec3( t1.x * q.x + t1.z * q.z, q.y, t1.y * q.x + t1.w * q.z )
  reflectedLight.directSpecular += rectAreaLight.color * ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y ) * LTC_ClippedSphereFormFactor( lampEdges( LAMP_GLOSS( c ), LAMP_GLOSS( w ), LAMP_GLOSS( h ) ) );
  #ifndef LAMP_NET
  if ( max( material.diffuseColor.r, max( material.diffuseColor.g, material.diffuseColor.b ) ) <= 0.0 ) return;
  vec3 lampArrow = lampEdges( to, rectAreaLight.halfWidth, rectAreaLight.halfHeight );
  #endif
  float l = length( lampArrow );
  reflectedLight.directDiffuse += rectAreaLight.color * material.diffuseColor * max( ( l * l - dot( lampArrow, geometryNormal ) ) / ( l + 1.0 ), 0.0 );
}
`, IF = '\n#if defined( LAMP_NET ) && NUM_RECT_AREA_LIGHTS > 0\n';

/** To be called before the first material is built. If three.js ever writes these parts differently, its own version stays. */
export function fastLamps() {
  const C = THREE.ShaderChunk, V = THREE.ShaderLib.physical, P = 'lights_physical_pars_fragment', B = 'lights_fragment_begin', s = C[P], a = s.indexOf('void RE_Direct_RectArea_Physical'), b = s.indexOf('#endif', a), pick = 'rectAreaLight = rectAreaLights[ i ];';
  if (a < 0 || b < 0 || s.includes('lampEdges') || !C[B].includes(pick) || !V.vertexShader.includes('#include <worldpos_vertex>')) return;
  C[P] = s.slice(0, a) + '#ifdef LAMP_NET\nvarying vec3 vLampArrow[ NUM_RECT_AREA_LIGHTS ]; vec3 lampArrow;\n#endif\n' + EDGES + LIGHT + s.slice(b);
  C[B] = C[B].replace(pick, pick + '\n#ifdef LAMP_NET\nlampArrow = vLampArrow[ i ];\n#endif\n');
  V.vertexShader = V.vertexShader.replace('#include <common>', '#include <common>' + IF + 'struct RectAreaLight { vec3 color; vec3 position; vec3 halfWidth; vec3 halfHeight; };\nuniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ]; varying vec3 vLampArrow[ NUM_RECT_AREA_LIGHTS ];\n' + EDGES + '#endif\n')
    .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>' + IF + 'for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) vLampArrow[ i ] = lampEdges( rectAreaLights[ i ].position - mvPosition.xyz, rectAreaLights[ i ].halfWidth, rectAreaLights[ i ].halfHeight );\n#endif\n');
}
