// Entry for /tiplog/ (loaded by /tiplog/index.html).
import "../shared/app.css";
// Archivo for text and Martian Mono for typed figures, both self-hosted. Besley, the display
// face, is declared in tiplog.css from ./fonts.
import "@fontsource-variable/archivo";
import "@fontsource-variable/martian-mono";
import "./tiplog.css";
import { mount } from "../shared";
import { TiplogPage } from "./TiplogPage";

mount(<TiplogPage />);
