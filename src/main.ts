import { mount } from "svelte";
import App from "./App.svelte";
import { poprosOTrwaleMiejsce } from "./baza/trwale-miejsce";
import "./styl.css";

const cel = document.getElementById("app");
if (!cel) throw new Error("Brak elementu #app w index.html");

void poprosOTrwaleMiejsce();

export default mount(App, { target: cel });
