// Bebê Deck - app.js (ligação com o SDK do Ulanzi)

var ACTION_TYPES = {
    'com.kevinraian.babydeck.bichinho': AnimalKey,
    'com.kevinraian.babydeck.esconde': PeekabooKey,
    'com.kevinraian.babydeck.notinha': NoteKey,
    'com.kevinraian.babydeck.balao': BalloonKey,
    'com.kevinraian.babydeck.bichinhoreal': AnimalRealKey,
    'com.kevinraian.babydeck.escondereal': PeekabooRealKey,
    'com.kevinraian.babydeck.caixinha': MusicBoxKey,
    'com.kevinraian.babydeck.veiculos': VehicleKey,
    'com.kevinraian.babydeck.bolhas': BubbleKey,
    'com.kevinraian.babydeck.vagalume': FireflyKey,
    'com.kevinraian.babydeck.comidinha': FeedKey
};

$UD.connect('com.kevinraian.babydeck');

$UD.onConnected(function () { });

function ensureKey(jsn) {
    var inst = Baby.keys[jsn.context];
    if (inst) return inst;
    var Type = ACTION_TYPES[jsn.uuid];
    if (!Type) return null;
    return new Type(jsn.context);
}

$UD.onAdd(function (jsn) {
    var inst = Baby.keys[jsn.context];
    if (inst) inst.refresh();
    else ensureKey(jsn);
});

$UD.onSetActive(function (jsn) {
    var inst = Baby.keys[jsn.context];
    if (inst) inst.setActive(jsn.active);
});

$UD.onRun(function (jsn) {
    var inst = ensureKey(jsn);
    if (inst) inst.press();
});

$UD.onClear(function (jsn) {
    if (!jsn.param) return;
    for (var i = 0; i < jsn.param.length; i++) {
        var inst = Baby.keys[jsn.param[i].context];
        if (inst) inst.destroy();
    }
});
