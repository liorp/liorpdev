// Entry for /evade/ (loaded by /evade/index.html).
// 1. The shared stylesheet: Tailwind, design tokens, Magic UI animations.
import "../shared/app.css";
// 2. This page's fonts, self-hosted. Only what is imported here ships.
import "@fontsource-variable/unbounded";
import "@fontsource-variable/onest";
// 3. The page.
import { mount } from "../shared";
import { EvadePage } from "./EvadePage";

mount(<EvadePage />);
