// Entry for /cashout/ (loaded by /cashout/index.html).
import "../shared/app.css";
// Archivo for text and Martian Mono for typed figures, both self-hosted. Besley, the display
// face, is declared in cashout.css from ./fonts.
import "@fontsource-variable/archivo";
import "@fontsource-variable/martian-mono";
import "./cashout.css";
import { mount } from "../shared";
import { CashoutPage } from "./CashoutPage";

mount(<CashoutPage />);
