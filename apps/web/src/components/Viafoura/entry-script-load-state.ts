// Viafoura's entry script scans the DOM for widgets only once, when it
// loads. Widgets mounted after that need a rescan (see ViafouraConversations),
// so track whether the script has already loaded.
let loaded = false;

export const markViafouraEntryScriptLoaded = () => {
  loaded = true;
};

export const isViafouraEntryScriptLoaded = () => loaded;
