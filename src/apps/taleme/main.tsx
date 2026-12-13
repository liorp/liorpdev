// Entry for /taleme/ (loaded by /taleme/index.html).
import "../shared/app.css";
// Body face. The display face, Fraunces 900, is self-hosted from ./fonts in taleme.css.
import "@fontsource-variable/nunito-sans";
import "./taleme.css";
import "./sections.css";
import { mount } from "../shared";
import { TalemePage } from "./TalemePage";

mount(<TalemePage />);
