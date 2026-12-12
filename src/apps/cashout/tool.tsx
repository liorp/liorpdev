import "../shared/app.css";
import "@fontsource-variable/archivo";
import "@fontsource-variable/martian-mono";
import "./cashout.css";
import { mount } from "../shared";
import { ToolPage } from "../shared/ToolPage";
import ToolControls from "./ToolControls";
import { app, paper } from "./theme";

mount(
	<ToolPage app={app} theme={paper}>
		<ToolControls />
	</ToolPage>,
);
