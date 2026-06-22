/**
 * Desa el contingut del curs i l'arbre de temes al fitxer Dades.html de Google Drive.
 */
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
}

/**
 * Carrega la interfície d'usuari a partir de l'arxiu Index.html.
 */
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Tecnologia 3er ESO')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Permet incloure subfitxers HTML (.html) de tipus estils o JavaScript dins del document principal.
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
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
      Session.getActiveUser().getEmail() || "Alumne Local",
      dadesNotes.titolQuiz,
      dadesNotes.totals,
      dadesNotes.intents,
      dadesNotes.errors,
      detectatAtzar
    ]);
    
    return "✅ Notes guardades";
  } catch(e) {
    return "❌ Error en desar nota: " + e.toString();
  }
}

/**
 * 🌟 NOVA FUNCIÓ: Rep les imatges locals des de l'interfície web,
 * les guarda a l'arrel del teu Google Drive i en retorna l'ID.
 */
function pujarImatgeADrive(base64Data, nomFitxer, mimeType) {
  try {
    // Convertim la cadena Base64 que envia el navegador en un xip de dades reals (Blob)
    var bytes = Utilities.base64Decode(base64Data);
    var blob = Utilities.newBlob(bytes, mimeType, nomFitxer);
    
    // Creem el fitxer directament al teu espai de Google Drive
    var fitxer = DriveApp.createFile(blob);
    
    // Retornem l'ID del fitxer creat perquè la interfície s'actualitzi automàticament
    return {
      success: true,
      id: fitxer.getId()
    };
  } catch (error) {
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * Rep un fitxer d'imatge en codificació Base64 des de la web de l'editor, 
 * el desa en una carpeta central de Drive i retorna l'ID d'accés lliure.
 */
function pujarImatgeADrive(base64Data, nomFitxer) {
  try {
    // 1. Gestionar o crear una carpeta unificada a la teva unitat de Drive
    const NOM_CARPETA_SISTEMA = "App_Interactiva_Imatges";
    let llistaCarpetes = DriveApp.getFoldersByName(NOM_CARPETA_SISTEMA);
    let carpetaDesti;
    
    if (llistaCarpetes.hasNext()) {
      carpetaDesti = llistaCarpetes.next();
    } else {
      carpetaDesti = DriveApp.createFolder(NOM_CARPETA_SISTEMA);
    }
    
    // 2. Netejar i decodificar els fragments del format Base64
    const blocsCodi = base64Data.split(',');
    const metadataMime = blocsCodi[0].match(/:(.*?);/)[1]; // Extreu el tipus de fitxer real (png, jpg, etc.)
    const decodificacioBytes = Utilities.base64Decode(blocsCodi[1]);
    
    // 3. Generar el Blob binari real d'imatge a partir del text decodificat
    const fitxerBlob = Utilities.newBlob(decodificacioBytes, metadataMime, nomFitxer);
    const fitxerCreat = carpetaDesti.createFile(fitxerBlob);
    
    // 4. GARANTIA D'ACCÉS: Concedir permisos de lectura lliure amb enllaç per evitar que els alumnes vegin imatges trencades
    fitxerCreat.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    // 5. Retornar l'ID net per desar automàticament a Dades.html
    return fitxerCreat.getId();
    
  } catch (error) {
    throw new Error("Error en la pujada al servidor de Google Drive: " + error.toString());
  }
}