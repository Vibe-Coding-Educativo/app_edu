<?php
// SPDX-License-Identifier: AGPL-3.0-or-later
// La gente del campus (ADR 0005). GitHub Pages solo sirve archivos, así que quien pone en contacto a los visitantes es
// este programa, en el hosting de bilateria.org. Cada navegador le dice cada pocos segundos en qué sitio del campus está
// y recibe quién más hay en ese mismo sitio, cuánta gente hay en todo el campus y cuándo volver a avisar. Al abrir el
// plano (1.21.0) pide además dónde está cada persona del campus, sin su número: el sitio, la puerta y el nivel de la calle.
// Desde la 1.34.0 dice también a quién tiene en su pantalla (las seis primeras cifras de su número, las mismas que
// recibe), y a cada uno se le dice si los demás le tienen en la suya: así su figura sale de frente o de espaldas.
//
// De cada visitante solo se tiene, mientras está, un número al azar que su navegador inventa en cada visita y su sitio
// en el campus. A los 12 segundos de no dar señales se borra. No se guarda la dirección IP ni se usan cookies.
// Para vigilar cómo va se apuntan sumas por hora (peticiones y máximos), sin nada de nadie.
declare(strict_types=1);

const ORIGENES = ['https://vibe-coding-educativo.github.io', 'http://localhost:8377', 'http://127.0.0.1:8377'];
const CADUCA = 12;       // segundos sin noticias para dar a alguien por ido
const RITMO_JUNTOS = 2;  // cada cuántos segundos avisa quien tiene a alguien en su mismo sitio
const RITMO_SOLO = 5;    // y quien está solo en el suyo
const CARGA_MAX = 25;    // peticiones por segundo que se dejan llegar; por encima, se pide a todos que avisen más despacio
                         // (medido el 09-12-2026: el hosting responde bien a 50 por segundo y falla a 80)
const TOPE_GENTE = 400;  // más allá no se apunta a nadie más: se le dice cuántos hay y no ve a nadie
const TOPE_SITIO = 16;   // cuántas personas de un mismo sitio se devuelven
const DIAS = 90;         // lo que se conserva del registro por horas
const PASO = 8;          // durante cuántos segundos se dice de dónde viene quien acaba de cambiar de sitio y a dónde ha ido
                         // quien se acaba de ir: así quien se queda le ve entrar por la puerta o salir por ella

$t0 = microtime(true);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
header('Vary: Origin');
$origen = $_SERVER['HTTP_ORIGIN'] ?? '';
if (!in_array($origen, ORIGENES, true)) { http_response_code(403); exit('{}'); }
header('Access-Control-Allow-Origin: ' . $origen);
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); exit('{}'); }

$id = (string)($_POST['id'] ?? '');
$sitio = (string)($_POST['e'] ?? '');
$ancla = (string)($_POST['a'] ?? '');
$nivel = (string)($_POST['n'] ?? '');
if (!preg_match('/^[a-f0-9]{16}$/', $id) || !preg_match('/^[a-z0-9-]{1,64}$/', $sitio) || !preg_match('/^[a-z0-9-]{0,40}$/', $ancla) || !preg_match('/^[a-z0-9-]{0,24}$/', $nivel)) { http_response_code(400); exit('{}'); }
$mapa = !empty($_POST['mapa']);
$entero = fn($v) => max(-100000, min(100000, (int)round((float)$v)));
$x = $entero($_POST['x'] ?? 0);
$z = $entero($_POST['z'] ?? 0);
$adios = !empty($_POST['fin']);
// A quién tiene en su pantalla: hasta TOPE_SITIO números cortos. Sin el dato (un campus de antes), null
$ve = null;
if (isset($_POST['v'])) {
    $ve = array_values(array_unique(array_filter(explode(',', (string)$_POST['v']), fn($c) => (bool)preg_match('/^[a-f0-9]{6}$/', $c))));
    $ve = array_slice($ve, 0, TOPE_SITIO);
}

$carpeta = __DIR__ . '/data';
$fp = fopen($carpeta . '/estado.json', 'c+b');
if (!$fp || !flock($fp, LOCK_EX)) { http_response_code(503); exit('{}'); }
$estado = json_decode((string)stream_get_contents($fp), true);
if (!is_array($estado)) $estado = [];
$gente = is_array($estado['g'] ?? null) ? $estado['g'] : [];
$hora = is_array($estado['h'] ?? null) ? $estado['h'] : [];

$ahora = time();
foreach ($gente as $k => $v) if ($ahora - $v[0] > CADUCA) unset($gente[$k]);
$lleno = false;
if ($adios) unset($gente[$id]);
elseif (isset($gente[$id]) || count($gente) < TOPE_GENTE) {
    // De cada persona: cuándo avisó, su sitio, delante de qué está, su posición, si acaba de cambiar de sitio, de cuál viene
    // y cuándo, el nivel de su calle y a quién tiene en su pantalla (si lo dice)
    $antes = $gente[$id] ?? null;
    $viene = $antes && $antes[1] !== $sitio ? [$antes[1], $ahora] : ($antes && isset($antes[5]) ? [$antes[5], $antes[6]] : ['', 0]);
    $gente[$id] = [$ahora, $sitio, $ancla, $x, $z, $viene[0], $viene[1], $nivel];
    if ($ve !== null && !$mapa) $gente[$id][8] = $ve;
    elseif ($mapa && isset($antes[8])) $gente[$id][8] = $antes[8];
}
else $lleno = true;

// Quién hay en cada sitio, y lo que eso supone de peticiones por segundo
$porSitio = [];
foreach ($gente as $v) $porSitio[$v[1]] = ($porSitio[$v[1]] ?? 0) + 1;
$carga = 0.0; $juntas = 0;
foreach ($porSitio as $n) { $carga += $n > 1 ? $n / RITMO_JUNTOS : $n / RITMO_SOLO; $juntas = max($juntas, $n); }
$freno = max(1.0, $carga / CARGA_MAX);

$otros = []; $idas = []; $corto = substr($id, 0, 6);
if (!$adios && !$lleno) foreach ($gente as $k => $v) {
    if ($k === $id) continue;
    $reciente = ($v[5] ?? '') !== '' && $ahora - ($v[6] ?? 0) <= PASO;
    // Quien está aquí, con el sitio del que viene si acaba de llegar; quien acaba de irse de aquí, con el sitio al que ha ido
    // y si te tiene en su pantalla (1, 0, o null si su campus no lo dice)
    if ($v[1] === $sitio && count($otros) < TOPE_SITIO) $otros[] = [substr((string)$k, 0, 6), $v[2], $v[3], $v[4], $reciente ? $v[5] : '', isset($v[8]) ? (in_array($corto, $v[8], true) ? 1 : 0) : null];
    elseif ($reciente && $v[5] === $sitio && count($idas) < TOPE_SITIO) $idas[] = [substr((string)$k, 0, 6), $v[1]];
}
// Para el plano: dónde está cada una de las demás personas, sin su número ni nada que la distinga
$todos = [];
if ($mapa && !$adios && !$lleno) foreach ($gente as $k => $v) if ($k !== $id) $todos[] = [$v[1], $v[2], $v[7] ?? '', $v[3], $v[4]];
$ritmo = round(($otros ? RITMO_JUNTOS : RITMO_SOLO) * $freno, 1);

// El registro por horas (en UTC): al cambiar de hora, la que acaba se apunta en una línea
$clave = gmdate('Y-m-d H');
if (($hora['k'] ?? '') !== $clave) {
    if (!empty($hora['k'])) {
        $registro = $carpeta . '/horas.tsv';
        $linea = implode("\t", [$hora['k'], $hora['p'] ?? 0, $hora['c'] ?? 0, $hora['g'] ?? 0, $hora['j'] ?? 0, $hora['l'] ?? 0, $hora['ms'] ?? 0]) . "\n";
        if (!is_file($registro)) $linea = "hora_utc\tpeticiones\tcon_compania\tpico_personas\tpico_mismo_sitio\tfrenadas\tms_max\n" . $linea;
        file_put_contents($registro, $linea, FILE_APPEND);
        // Caducidad: cuando sobran muchas líneas, se quedan las de los últimos días
        $lineas = file($registro);
        if ($lineas !== false && count($lineas) > DIAS * 24 + 240) file_put_contents($registro, $lineas[0] . implode('', array_slice($lineas, -DIAS * 24)));
    }
    $hora = ['k' => $clave, 'p' => 0, 'c' => 0, 'g' => 0, 'j' => 0, 'l' => 0, 'ms' => 0];
}
$hora['p']++;
if ($otros) $hora['c']++;
$hora['g'] = max($hora['g'], count($gente));
$hora['j'] = max($hora['j'], $juntas);
if ($freno > 1) $hora['l']++;
$hora['ms'] = max($hora['ms'], round((microtime(true) - $t0) * 1000, 1));

rewind($fp);
ftruncate($fp, 0);
fwrite($fp, json_encode(['g' => $gente, 'h' => $hora]));
fflush($fp);
flock($fp, LOCK_UN);
fclose($fp);

$respuesta = ['n' => count($gente) + ($lleno ? 1 : 0), 'o' => $otros, 'i' => $idas, 'r' => $ritmo];
if ($mapa) $respuesta['m'] = $todos;
echo json_encode($respuesta);
