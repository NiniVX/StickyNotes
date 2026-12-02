// ---------------------
// ----- < Setup > -----
// ---------------------


// < Database>
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
    getFirestore, collection, addDoc, onSnapshot,
    doc, updateDoc, query, orderBy, serverTimestamp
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

let VerkaufId;
let NotesId;

let verkauf = {};
let notes = {};
let unsubNotes = null;


// < Link zum HTML >
const menu = document.getElementById("menu-list");


// --------------------
// ----- < Code > -----
// --------------------

console.log("script.js geladen");

onSnapshot(collection(db, "verkauf"), (snap) => {
    verkauf = {};
    snap.forEach(d => { verkauf[d.id] = { id: d.id, ...d.data() }; });

    window.verkauf = verkauf;

    render();
});




// -------------------------
// ----- < Functions > -----
// -------------------------

function render() {
renderMenu();
}



function renderMenu() {
	const verkaufRow = menu.firstElementChild;
    verkaufRow.replaceChildren();


	const verkaufSelect = document.createElement("select");
	verkaufSelect.id = "verkaufSelect";

		for (index of verkauf) {
			for (verkauf of index){
				const option = document.createElement("option");
				option.value = verkauf.id;
				option.textContent = verkauf.name;
				verkaufSelect.appendChild(option);
			}
		}
		const optionNew = document.createElement("option");
		optionNew.value = "new";
		optionNew.textContent = "Neuer Verkauf";
		verkaufSelect.appendChild(optionNew);

	verkaufSelect.addEventListener("change", (e) => {
		if (e.target.value === "new") {neuerVerkauf();}
		else {wechsleVerkauf(e.target.value);}
	});

	verkaufRow.appendChild(verkaufSelect);
}


function openVerkauf(verkaufId) {
  return onSnapshot(
    query(collection(db, "verkauf", verkaufId, "notes"), orderBy("createdAt")),
    (snap) => {
      notes = {};
      snap.forEach(d => { notes[d.id] = { id: d.id, ...d.data() }; });
      render();
    }
  );
}

function wechsleVerkauf(verkaufId) {
  if (unsubNotes) unsubNotes();

  notes = {};
  unsubNotes = onSnapshot(
    query(collection(db, "verkauf", verkaufId, "notes"), orderBy("createdAt")),
    (snap) => {
      notes = {};
      snap.forEach(d => { notes[d.id] = { id: d.id, ...d.data() }; });
      renderNotes();
    }
  );
}
