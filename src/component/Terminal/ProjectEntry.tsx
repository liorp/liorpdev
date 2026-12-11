import { useReveal } from "../../hook";

type ProjectEntryProps = {
	name: string;
	description: string;
	url?: string;
	icon?: string;
	delay?: number;
	onClick?: () => void;
};

export const ProjectEntry = ({
	name,
	description,
	url,
	icon,
	delay = 0,
	onClick,
}: ProjectEntryProps) => {
	const visible = useReveal(delay);

	if (!visible) return null;

	const indent = icon ? "ml-8" : "ml-6";
	const external = url?.startsWith("http");

	const content = (
		<>
			<div className="flex items-center gap-3">
				{icon ? (
					<img
						src={icon}
						alt=""
						width={20}
						height={20}
						className="size-5 shrink-0 rounded-[5px]"
					/>
				) : (
					<span className="text-[#00ff41]">{">"}</span>
				)}
				<span className="project-name">{name}</span>
			</div>
			<div className={`project-desc ${indent}`}>{description}</div>
			{url && <div className={`project-link ${indent} mt-1`}>{url}</div>}
		</>
	);

	if (url) {
		return (
			<a
				href={url}
				target={external ? "_blank" : undefined}
				rel={external ? "noreferrer" : undefined}
				className="project-entry block"
			>
				{content}
			</a>
		);
	}

	return (
		<button
			type="button"
			onClick={onClick}
			className="project-entry block w-full text-left cursor-pointer"
		>
			{content}
		</button>
	);
};
