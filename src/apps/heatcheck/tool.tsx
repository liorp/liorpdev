import "../shared/app.css";
import "@fontsource-variable/archivo/wdth.css";
import "./heatcheck.css";
import { mount } from "../shared";
import { ToolPage } from "../shared/ToolPage";
import ToolControls from "./ToolControls";
import { app, theme } from "./theme";

mount(
	<ToolPage app={app} theme={theme}>
		<ToolControls />
	</ToolPage>,
);
