import { mount } from "svelte";
import App from "./App.svelte";
import { poprosOTrwaleMiejsce } from "./baza/trwale-miejsce";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/inter/wght.css";
import "./styl.css";

const cel = document.getElementById("app");
if (!cel) throw new Error("Brak elementu #app w index.html");

void poprosOTrwaleMiejsce();

export default mount(App, { target: cel });
