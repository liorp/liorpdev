import "../shared/app.css";
import "./cuecard.css";
import { mount } from "../shared";
import { ToolPage } from "../shared/ToolPage";
import ToolControls from "./ToolControls";
import { app, glass } from "./theme";

mount(
	<ToolPage app={app} theme={glass}>
		<ToolControls />
	</ToolPage>,
);
