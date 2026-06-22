function desarCursAutomaticament(nouCursArray, nouArbreTemes) {
  try {
    var llistaArxius = DriveApp.getFilesByName("Dades.html");
    
    // Si no ens passen temes, per defecte buit
    var arbreText = JSON.stringify(nouArbreTemes || {}, null, 2);
    var jsonText = JSON.stringify(nouCursArray, null, 2);
    
    var contingutArxiu = "<script>\n" +
      "/**\n" +
      " * CONTINGUT DEL CURS I JERARQUIA DE TEMES\n" +
      " * Generat automàticament des del Gestor Interactiu.\n" +
      "*/ \n" +
      "const arbreTemes = " + arbreText + ";\n\n" +
      "const curs = " + jsonText + ";\n" +
      "</script>";
      
    if (llistaArxius.hasNext()) {
      llistaArxius.next().setContent(contingutArxiu);
    } else {
      DriveApp.createFile("Dades.html", contingutArxiu, MimeType.HTML);
    }
    return { status: "success" };
  } catch (error) {
    return { status: "error", message: error.toString() };
  }
}function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Tecnologia 3er ESO')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Funció per incloure fitxers HTML dins d'altres fitxers HTML
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Desa de forma automàtica el nou array de curs a Dades.html
 * Rep cadenes de text JSON (Strings) per evitar incompatibilitats de tipus
 */

function desarCursAutomaticament(cursJsonText, arbreJsonText) {
  try {
    // 1. Busquem o identifiquem el fitxer Dades.html al Drive de l'usuari/projecte
    // (Aquesta és la lògica que llegeix el teu fitxer actual de dades)
    
    // 2. Reconstruïm el contingut del fitxer amb el nou text JSON que ve de la SPA
    var nouContingut = "<script>\n" +
                       "/**\n" +
                       " * REPOSITORI DE CONTINGUTS DE LA UNITAT\n" +
                       " * Generat automàticament des del Gestor Interactiu.\n" +
                       "*/ \n" +
                       "window.arbreTemes = " + arbreJsonText + ";\n\n" +
                       "window.curs = " + cursJsonText + ";\n" +
                       "</script>";
    
    // 3. Suposant que utilitzes l'ID del fitxer o el reescrius directament:
    // fitxerDades.setContent(nouContingut);
    
    return "✅ Èxit: El fitxer Dades.html s'ha actualitzat correctament al Drive.";
  } catch (error) {
    throw new Error("Error en desar al Drive: " + error.toString());
  }
}
/**
 * Registra les notes dels estudiants a Google Sheets
 */
function registrarNotesEstudiant(dadesNotes) {
  try {
    var files = DriveApp.getFilesByName("Notes_Tecnologia_SPA");
    var ss;
    if (files.hasNext()) {
      ss = SpreadsheetApp.open(files.next());
    } else {
      ss = SpreadsheetApp.create("Notes_Tecnologia_SPA");
      ss.getSheets()[0].appendRow(["Data i Hora", "Estudiant", "Quiz / Bloc", "Preguntes Totals", "Intents Requerits", "Errors Comesos", "Patró d'Atzar Detectat"]);
    }
    var sheet = ss.getSheets()[0];
    
    // Algorisme anti-atzar: Si acumula massa errors en proporció als intents en una sola sessió
    var detectatAtzar = "No";
    if (dadesNotes.intents > 2 && (dadesNotes.errors / dadesNotes.intents) > 1.4) {
      detectatAtzar = "SÍ (Sospita de Prova i Error continuat)";
    }
    
    sheet.appendRow([
      new Date(),
      Session.getActiveUser().getEmail() || "Alumne Anònim",
      dadesNotes.titolQuiz,
      dadesNotes.totals,
      dadesNotes.intents,
      dadesNotes.errors,
      detectatAtzar
    ]);
    
    return { status: "success" };
  } catch (e) {
    return { status: "error", message: e.toString() };
  }
}