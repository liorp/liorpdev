import "../shared/app.css";
import "@fontsource-variable/big-shoulders-display";
import "@fontsource-variable/archivo";
import "./offcut.css";
import { mount } from "../shared";
import { ToolPage } from "../shared/ToolPage";
import ToolControls from "./ToolControls";
import { app, chalk } from "./theme";

mount(
	<ToolPage app={app} theme={chalk}>
		<ToolControls />
	</ToolPage>,
);
