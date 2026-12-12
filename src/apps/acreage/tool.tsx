import "../shared/app.css";
import "@fontsource-variable/public-sans";
import "./acreage.css";
import { mount } from "../shared";
import { ToolPage } from "../shared/ToolPage";
import ToolControls from "./Rectangle";
import { app, corn } from "./theme";

mount(
	<ToolPage app={app} theme={corn}>
		<ToolControls />
	</ToolPage>,
);
