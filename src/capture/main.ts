import { mount } from "svelte";
import "../app.css";
import CaptureStage from "./CaptureStage.svelte";

mount(CaptureStage, { target: document.getElementById("capture")! });
