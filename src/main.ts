import { mount } from "svelte";
import App from "./App.svelte";
import "./styl.css";

const cel = document.getElementById("app");
if (!cel) throw new Error("Brak elementu #app w index.html");

export default mount(App, { target: cel });
