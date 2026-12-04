// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * Correos del Repositorio para el Bot de IA Educativa (@IAEducativa_bot).
 *
 * Desde el 04-12-2026 el repositorio está en datos/recursos.json, en GitHub, y el bot lo escribe allí (ADR 0003):
 * la hoja de cálculo queda como archivo y este programa ya no la toca. Solo sirve para una cosa que el bot no
 * puede hacer por sí mismo: escribir, desde la cuenta del propietario, a quienes dieron de alta recursos con el
 * antiguo formulario (el código para /misrecursos y los avisos del semáforo de privacidad).
 *
 * Solo escribe a esas direcciones: están en Propiedades del script («correo:<dirección>»), que solo ve la cuenta
 * propietaria, desde el 27-10-2026 (ADR 0001). Con cualquier otra no manda nada.
 *
 * Se publica como aplicación web (ejecutar como el propietario, acceso para cualquiera): sin la clave que comparte
 * con el bot no hace nada. En el código va su huella SHA-256, no la clave: el repositorio es público.
 *
 * Petición POST con JSON {clave, accion: "correo", correo, asunto, texto} → {ok, enviados: 0 | 1}.
 */

const PREFIJO_CORREO = 'correo:';
const HUELLA_CLAVE = 'b62d5280376774908becb93dd63ff2a7e5a8ed5994b758a6d62736497c95ff01';

function doPost(e) {
  let p;
  try {
    p = JSON.parse(e.postData.contents);
  } catch (error) {
    return respuesta_({ error: 'La petición no es JSON' });
  }
  if (huella_(p.clave) !== HUELLA_CLAVE) return respuesta_({ error: 'Clave incorrecta' });
  try {
    switch (p.accion) {
      case 'correo': return respuesta_(correo_(p.correo, p.asunto, p.texto));
      default: return respuesta_({ error: 'Acción desconocida: ' + p.accion });
    }
  } catch (error) {
    return respuesta_({ error: String(error) });
  }
}

function huella_(texto) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(texto || ''), Utilities.Charset.UTF_8)
    .map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}

function respuesta_(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

/** Un correo a una dirección del antiguo formulario; a cualquier otra, nada. */
function correo_(correo, asunto, texto) {
  const destino = String(correo || '').trim().toLowerCase();
  if (!destino || !asunto || !texto) return { error: 'Faltan el correo, el asunto o el texto' };
  if (PropertiesService.getScriptProperties().getProperty(PREFIJO_CORREO + destino) === null) {
    return { ok: true, enviados: 0 };
  }
  MailApp.sendEmail({ to: destino, subject: String(asunto), body: String(texto), name: 'Vibe Coding Educativo' });
  return { ok: true, enviados: 1 };
}

// Para autorizar los permisos la primera vez: ejecutarla una vez desde el editor.
function autorizar() {
  MailApp.getRemainingDailyQuota();
}
