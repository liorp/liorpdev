// Entry for /cuecard/ (loaded by /cuecard/index.html).
import "../shared/app.css";
// This page's fonts (self-hosted in ./fonts) and the hero prompter's styles.
import "./cuecard.css";
import { mount } from "../shared";
import { CuecardPage } from "./CuecardPage";

mount(<CuecardPage />);
