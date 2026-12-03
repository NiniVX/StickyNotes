// ---------------------
// ----- < Setup > -----
// ---------------------

// < Database>
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
	getFirestore, collection, onSnapshot, doc, updateDoc,
	serverTimestamp, deleteDoc, setDoc, deleteField
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
	apiKey: "AIzaSyDVsk6NLIiH-TxwbpL2Efv1BO2hylo-_U0",
	authDomain: "abiorgan-sticky-notes.firebaseapp.com",
	projectId: "abiorgan-sticky-notes",
	storageBucket: "abiorgan-sticky-notes.firebasestorage.app",
	messagingSenderId: "866921124185",
	appId: "1:866921124185:web:752d1ec05d8f826221bc48"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// < Variablen >
let selectedVerkauf;
let verkauf = {};

const colors = [
	{ id: "red", label: "Red" },
	{ id: "orange", label: "Orange" },
	{ id: "yellow", label: "Yellow" },
	{ id: "lime", label: "Lime" },
	{ id: "green", label: "Green" },
	{ id: "teal", label: "Teal" },
	{ id: "cyan", label: "Cyan" },
	{ id: "blue", label: "Blue" },
	{ id: "navy", label: "Navy" },
	{ id: "purple", label: "Purple" },
	{ id: "magenta", label: "Magenta" },
	{ id: "pink", label: "Pink" },
	{ id: "brown", label: "Brown" },
	{ id: "white", label: "White" },
	{ id: "gray", label: "Gray" },
	{ id: "black", label: "Black" },
];

// < Link zum HTML >
const menu = document.getElementById("menu-list");
const editor = document.getElementById("adder-list");
const notesList = document.getElementById("notes-list");


// --------------------
// ----- < Code > -----
// --------------------

console.log("script.js geladen");

onSnapshot(
	collection(db, "verkauf"),
	(snap) => {
		verkauf = {};
		snap.forEach(d => { verkauf[d.id] = { ...d.data(), id: d.id }; });
		render();
	},
	(err) => console.error("Listener-Fehler:", err.code, err.message)
);

render();


// -------------------------
// ----- < Functions > -----
// -------------------------

function render() {
	if (!selectedVerkauf || !verkauf[selectedVerkauf]) {
		selectedVerkauf = Object.keys(verkauf)[0];
	}

	renderMenuSelect();
	renderMenuSub();
	renderNotesEditor();
	renderNotes(selectedVerkauf);
}

function renderMenuSelect() {
	menu.replaceChildren();

	const verkaufRow = document.createElement("div");
	verkaufRow.classList.add("basic-row", "menu-row");

	const verkaufLabel = document.createElement("label");
	verkaufLabel.setAttribute("for", "verkaufSelect");
	verkaufLabel.textContent = "Verkauf Auswählen: ";
	verkaufRow.appendChild(verkaufLabel);

	const verkaufSelect = document.createElement("select");
	verkaufSelect.id = "verkaufSelect";

	for (const v of Object.values(verkauf)) {
		const option = document.createElement("option");
		option.value = v.id;
		option.textContent = v.name;
		verkaufSelect.appendChild(option);
	}

	verkaufSelect.addEventListener("change", (e) => {
		wechsleVerkauf(e.target.value);
	});

	if (selectedVerkauf) verkaufSelect.value = selectedVerkauf;

	verkaufRow.appendChild(verkaufSelect);
	menu.appendChild(verkaufRow);
}

function renderMenuSub() {
	if (!selectedVerkauf) createWarnText(menu);

	let buttonBox = document.createElement("div");
	buttonBox.className = "basic-button-row basic-row";

	let equipButton = document.createElement("button");
	equipButton.type = "button";
	equipButton.textContent = "Neuer Verkauf";
	equipButton.addEventListener("click", () => {
		renderNeuerVerkauf();
	});

	buttonBox.appendChild(equipButton);
	menu.appendChild(buttonBox);

	if (selectedVerkauf) {
		const vid = selectedVerkauf;

		buttonBox = document.createElement("div");
		buttonBox.className = "basic-button-row remove-button-row basic-row";

		equipButton = document.createElement("button");
		equipButton.type = "button";
		equipButton.textContent = "Verkauf Entfernen";
		equipButton.addEventListener("click", () => {
			verkaufEntfernen(vid);
		});

		buttonBox.appendChild(equipButton);
		menu.appendChild(buttonBox);
	}
}

function renderNeuerVerkauf() {
	renderMenuSelect();

	const nameRow = document.createElement("div");
	nameRow.className = "basic-row editor-row";

	const nameLabel = document.createElement("label");
	nameLabel.textContent = "Verkauf Name:";
	nameLabel.htmlFor = "NameInput";

	const nameInput = document.createElement("input");
	nameInput.type = "text";
	nameInput.placeholder = "Name Eingeben";
	nameInput.id = "NameInput";

	nameRow.appendChild(nameLabel);
	nameRow.appendChild(nameInput);
	menu.appendChild(nameRow);

	const buttonBox = document.createElement("div");
	buttonBox.className = "basic-button-row basic-row";

	const equipButton = document.createElement("button");
	equipButton.type = "button";
	equipButton.textContent = "Verkauf Erstellen";
	equipButton.addEventListener("click", () => {
		neuerVerkauf();
	});

	buttonBox.appendChild(equipButton);
	menu.appendChild(buttonBox);
}

function wechsleVerkauf(id) {
	selectedVerkauf = id;
	render();
}

async function verkaufEntfernen(id) {
	await deleteDoc(doc(db, "verkauf", id));
	// Der Snapshot ruft render() auf und wählt automatisch den ersten Verkauf
}

async function neuerVerkauf() {
	const id = crypto.randomUUID();
	const name = document.getElementById("NameInput").value.trim() || "Verkauf";

	selectedVerkauf = id;

	await setDoc(doc(db, "verkauf", id), {
		name,
		presets: {},
		notes: {}
	});
	console.log("Neuer Verkauf erstellt:", id);
}

function renderNotesEditor() {
	editor.replaceChildren();
	if (!selectedVerkauf) {
		createWarnText(editor);
	}
	else {
		renderNotesSub(selectedVerkauf);
	}
}

function renderNotesSub(vid) {
	const adder = document.createElement("div");
	adder.className = "basic-sub-box adder-box";

	const adderButtonBox = document.createElement("div");
	adderButtonBox.className = "basic-button-row adder-button-row basic-row";

	const adderButton = document.createElement("button");
	adderButton.type = "button";
	adderButton.textContent = "Neues Note Preset";
	adderButton.addEventListener("click", () => {
		renderPresetEditor();
	});

	adderButtonBox.appendChild(adderButton);
	adder.appendChild(adderButtonBox);
	editor.appendChild(adder);

	const presets = verkauf[vid]?.presets ?? {};

	if (Object.keys(presets).length === 0) {
		createWarnText(editor, "Keine Presets Erstellt!");
		return;
	}

	const sortedPresets = Object.entries(presets).sort((a, b) =>
	(a[1].createdAt?.toMillis?.() ?? Infinity) - (b[1].createdAt?.toMillis?.() ?? Infinity)
);

	for (const [presetKey, preset] of sortedPresets) {
		const box = document.createElement("div");
		box.className = "basic-sub-box preset-box basic-list";

		const title = document.createElement("span");
		title.textContent = `${preset.name}`;
		box.appendChild(title);

		// Create Button
		let buttonBox = document.createElement("div");
		buttonBox.className = "basic-button-row create-button-row basic-row";

		let equipButton = document.createElement("button");
		equipButton.type = "button";
		equipButton.textContent = "Create Note";
		equipButton.addEventListener("click", () => {
			createNewNote(vid, preset);
		});

		buttonBox.appendChild(equipButton);
		box.appendChild(buttonBox);

		// Remove Button
		buttonBox = document.createElement("div");
		buttonBox.className = "basic-button-row remove-button-row basic-row";

		equipButton = document.createElement("button");
		equipButton.type = "button";
		equipButton.textContent = "Remove";
		equipButton.addEventListener("click", () => {
			updateDoc(doc(db, "verkauf", vid), {
				[`presets.${presetKey}`]: deleteField()
			});
		});

		buttonBox.appendChild(equipButton);
		box.appendChild(buttonBox);

		box.style.backgroundColor = preset.color;
		box.style.borderColor = "dark" + preset.color;

		if (preset.color === "white" || preset.color === "yellow") {
			title.style.color = "black";
		}

		if (preset.color === "purple") {box.style.borderColor = "darkmagenta";}
		if (preset.color === "yellow") {box.style.borderColor = "gold";}

		editor.appendChild(box);
	}
}

function renderPresetEditor() {
	const adderBox = editor.firstElementChild;
	adderBox.replaceChildren();

	const editorBox = document.createElement("div");
	editorBox.className = "editor-box basic-list";

	const nameRow = document.createElement("div");
	nameRow.className = "basic-row adder-row";

	const nameLabel = document.createElement("label");
	nameLabel.textContent = "Preset Name:";
	nameLabel.htmlFor = "itemNameInput";

	const nameInput = document.createElement("input");
	nameInput.type = "text";
	nameInput.placeholder = "Crepe mit Zimt und Zucker";
	nameInput.id = "itemNameInput";

	nameRow.appendChild(nameLabel);
	nameRow.appendChild(nameInput);

	const bonusRow = document.createElement("div");
	bonusRow.className = "basic-row adder-row basic-selector-row";

	const bonusLabel = document.createElement("label");
	bonusLabel.textContent = "Color:";
	bonusLabel.htmlFor = "ColorSelect";

	const bonusSelect = document.createElement("select");
	bonusSelect.id = "ColorSelect";

	for (const c of colors) {
		const option = document.createElement("option");
		option.value = c.id;
		option.textContent = c.label;
		bonusSelect.appendChild(option);
	}

	bonusRow.appendChild(bonusLabel);
	bonusRow.appendChild(bonusSelect);

	const buttonRow = document.createElement("div");
	buttonRow.className = "basic-row adder-row basic-button-row";

	const buttonInput = document.createElement("button");
	buttonInput.id = "itemCreateButton";
	buttonInput.textContent = "Create Note Preset";
	buttonInput.addEventListener("click", () => {
		createNotePreset();
	});

	buttonRow.appendChild(buttonInput);

	const cancleRow = document.createElement("div");
	cancleRow.className = "basic-row adder-row basic-button-row cancle-button-row";

	const cancleInput = document.createElement("button");
	cancleInput.id = "itemCreateCancle";
	cancleInput.textContent = "Cancle";
	cancleInput.addEventListener("click", () => {
		render();
	});

	cancleRow.appendChild(cancleInput);

	editorBox.appendChild(nameRow);
	editorBox.appendChild(bonusRow);
	editorBox.appendChild(buttonRow);
	editorBox.appendChild(cancleRow);
	adderBox.appendChild(editorBox);
}

function renderNotes(vid) {
	notesList.replaceChildren();

	if (!verkauf[vid]) return;

	const notes = verkauf[vid].notes ?? {};

	if (Object.keys(notes).length === 0) {
		createWarnText(notesList, "Keine Notes Erstellt!");
		return;
	}

	const sorted = Object.entries(notes)
		.sort((a, b) => (a[1].createdAt ?? 0) - (b[1].createdAt ?? 0));

	for (const [noteKey, note] of sorted) {
		const box = document.createElement("div");
		box.className = "basic-sub-box preset-box basic-list";

		const title = document.createElement("span");
		title.textContent = `${note.name}`;
		box.appendChild(title);

		const buttonBox = document.createElement("div");
		buttonBox.className = "basic-button-row progress-button-row basic-row";

		const equipButton = document.createElement("button");
		equipButton.type = "button";

		if (note.status === "new") {
			equipButton.textContent = "In Progress";
			equipButton.addEventListener("click", () => {
				updateDoc(doc(db, "verkauf", vid), {
					[`notes.${noteKey}.status`]: "wip"
				});
			});
		}
		else {
			equipButton.textContent = "Fertig";
			equipButton.addEventListener("click", () => {
				updateDoc(doc(db, "verkauf", vid), {
					[`notes.${noteKey}`]: deleteField()
				});
			});

			buttonBox.classList.add("create-button-row");
			buttonBox.classList.remove("progress-button-row");
		}

		buttonBox.appendChild(equipButton);
		box.appendChild(buttonBox);

		box.style.backgroundColor = note.color;
		box.style.borderColor = "dark" + note.color;

		if (note.color === "white" || note.color === "yellow") {
			title.style.color = "black";
		}

		if (note.color === "purple") {box.style.borderColor = "darkmagenta";}
		if (note.color === "yellow") {box.style.borderColor = "gold";}

		notesList.appendChild(box);

		if (note.status === "new") {box.classList.add("note-new");}
		if (note.status === "wip") {box.classList.add("note-wip");}
	}
}

async function createNotePreset() {
	const vid = selectedVerkauf;
	const id = crypto.randomUUID();

	await updateDoc(doc(db, "verkauf", vid), {
		[`presets.${id}`]: {
			id,
			name: document.getElementById("itemNameInput").value.trim() || "Preset",
			color: document.getElementById("ColorSelect").value || "red",
			createdAt: serverTimestamp()
		}
	});

	console.log("Neues Preset erstellt:", id);
}

async function createNewNote(vid, preset) {
	const id = crypto.randomUUID();

	await updateDoc(doc(db, "verkauf", vid), {
		[`notes.${id}`]: {
			id,
			name: preset.name,
			color: preset.color,
			status: "new",
			createdAt: Date.now()
		}
	});
}

function createWarnText(div, text) {
	const warnRow = document.createElement("div");
	warnRow.classList.add("basic-row", "warn-row");

	const warnText = document.createElement("span");
	warnText.textContent = text ?? "Kein Verkauf Ausgewählt!";
	warnRow.appendChild(warnText);
	div.appendChild(warnRow);
}