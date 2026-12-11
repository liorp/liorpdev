// Entry for /heatcheck/ (loaded by /heatcheck/index.html).
import "../shared/app.css";
// Archivo with its width axis: wide for the reading and headings, narrow for labels.
import "@fontsource-variable/archivo/wdth.css";
import "./heatcheck.css";
import { mount } from "../shared";
import { HeatCheckPage } from "./HeatCheckPage";

mount(<HeatCheckPage />);
