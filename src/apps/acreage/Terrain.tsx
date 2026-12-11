import { memo } from "react";
import {
	bales,
	bins,
	creek,
	demoParcel,
	eastOfCreek,
	ground as land,
	pathOf,
	road,
	roofs,
	trees,
} from "./land";

const FAR = 6000;
const creekPath = pathOf(creek);
const SUN = 0.36; // shadow offset as a share of height, falling to the south-east

/**
 * The drawn land, in feet. Static, so it renders once. Everything is flat colour with row
 * hatching, drawn to the ground scale the grid states.
 */
export const Terrain = memo(function Terrain() {
	return (
		<g>
			<defs>
				<pattern
					id="ac-corn"
					width="10"
					height="10"
					patternUnits="userSpaceOnUse"
				>
					<rect width="10" height="10" fill={land.corn} />
					<rect width="3.2" height="10" fill={land.cornRow} />
				</pattern>
				<pattern
					id="ac-pass"
					width="240"
					height="240"
					patternUnits="userSpaceOnUse"
				>
					<rect width="120" height="240" fill="#fff" fillOpacity="0.022" />
				</pattern>
				<pattern id="ac-soy" width="9" height="9" patternUnits="userSpaceOnUse">
					<rect width="9" height="9" fill={land.soy} />
					<rect width="9" height="3" fill={land.soyRow} />
				</pattern>
				<pattern
					id="ac-hay"
					width="44"
					height="44"
					patternUnits="userSpaceOnUse"
				>
					<rect width="44" height="44" fill={land.hay} />
					<rect y="6" width="44" height="9" fill={land.hayRow} />
				</pattern>
				<pattern
					id="ac-wheat"
					width="26"
					height="26"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(-24)"
				>
					<rect width="26" height="26" fill={land.wheat} />
					<rect width="26" height="5" fill={land.wheatRow} />
				</pattern>
				<pattern
					id="ac-soil"
					width="12"
					height="12"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(4)"
				>
					<rect width="12" height="12" fill={land.soil} />
					<rect width="12" height="4.5" fill={land.soilRow} />
				</pattern>
				<clipPath id="ac-in-pasture">
					<path d={pathOf(demoParcel, true)} />
				</clipPath>
			</defs>

			{/* Corn, as far as the eye goes. */}
			<rect
				x={-FAR}
				y={-FAR}
				width={FAR * 2}
				height={FAR * 2}
				fill="url(#ac-corn)"
			/>
			<rect
				x={-FAR}
				y={-FAR}
				width={FAR * 2}
				height={FAR * 2}
				fill="url(#ac-pass)"
			/>

			{/* East of the creek: hay to the north, beans below it, stubble past the road. */}
			<path
				d={pathOf(eastOfCreek(-FAR, -612, road.x0), true)}
				fill="url(#ac-hay)"
			/>
			<path
				d={pathOf(eastOfCreek(-600, road.y0, road.x0), true)}
				fill="url(#ac-soy)"
			/>
			<rect
				x={road.x1}
				y={-FAR}
				width={FAR}
				height={FAR + road.y0}
				fill="url(#ac-wheat)"
			/>
			{bales.map((bale) => (
				<g key={`${bale.x}`}>
					<circle
						cx={bale.x + 3}
						cy={bale.y + 3}
						r="5"
						fill={land.shadow}
						fillOpacity="0.3"
					/>
					<circle cx={bale.x} cy={bale.y} r="4.6" fill="#ecd08a" />
				</g>
			))}

			{/* South of the road: worked ground, a paddock, beans. */}
			<rect
				x={-FAR}
				y={road.y1}
				width={FAR + 420}
				height={FAR}
				fill="url(#ac-soil)"
			/>
			<path
				d={pathOf(eastOfCreek(road.y1, FAR, road.x0), true)}
				fill="url(#ac-soy)"
			/>
			<rect
				x={road.x1}
				y={road.y1}
				width={FAR}
				height={FAR}
				fill="url(#ac-hay)"
			/>
			<path
				d={pathOf(
					[
						{ x: 170, y: road.y1 },
						...creek.filter((p) => p.y >= road.y1 && p.y <= 940),
						{ x: 170, y: 940 },
					],
					true,
				)}
				fill={land.pastureDark}
			/>

			{/* The pasture the page opens on. */}
			<path d={pathOf(demoParcel, true)} fill={land.pasture} />
			<g clipPath="url(#ac-in-pasture)">
				<ellipse
					cx="-250"
					cy="-230"
					rx="210"
					ry="120"
					fill={land.pastureLight}
					fillOpacity="0.55"
				/>
				<ellipse
					cx="80"
					cy="260"
					rx="190"
					ry="110"
					fill={land.pastureLight}
					fillOpacity="0.5"
				/>
				<ellipse
					cx="150"
					cy="-290"
					rx="170"
					ry="90"
					fill={land.pastureDark}
					fillOpacity="0.5"
				/>
				<ellipse
					cx="-330"
					cy="330"
					rx="150"
					ry="90"
					fill={land.pastureDark}
					fillOpacity="0.45"
				/>
				{/* Cattle trails from the gate to the pond and the shade. */}
				<g
					fill="none"
					stroke="#9aa96a"
					strokeWidth="4"
					strokeLinecap="round"
					strokeOpacity="0.85"
				>
					<path d="M-300 430C-310 340-260 250-222 196" />
					<path d="M-176 150C-90 60-20-90 44-170" />
					<path d="M-300 430C-200 400-110 350-44 312" />
					<path d="M-250 150C-330 40-340-140-310-270" />
				</g>
				{/* Stock pond. */}
				<ellipse
					cx="-212"
					cy="172"
					rx="74"
					ry="52"
					fill="#8b8256"
					transform="rotate(-14 -212 172)"
				/>
				<ellipse
					cx="-212"
					cy="172"
					rx="62"
					ry="42"
					fill={land.water}
					transform="rotate(-14 -212 172)"
				/>
				<ellipse
					cx="-222"
					cy="164"
					rx="40"
					ry="22"
					fill={land.waterLight}
					fillOpacity="0.5"
					transform="rotate(-14 -222 164)"
				/>
			</g>

			{/* Creek and its banks. */}
			<path
				d={creekPath}
				fill="none"
				stroke={land.bank}
				strokeWidth="150"
				strokeLinejoin="round"
			/>
			<path
				d={creekPath}
				fill="none"
				stroke={land.water}
				strokeWidth="15"
				strokeLinejoin="round"
			/>
			<path
				d={creekPath}
				fill="none"
				stroke={land.waterLight}
				strokeWidth="4"
				strokeLinejoin="round"
				strokeOpacity="0.6"
			/>

			{/* Farmstead. */}
			<rect x="-412" y={road.y1} width="592" height="420" fill={land.lawn} />
			<g
				fill="none"
				stroke={land.gravel}
				strokeWidth="22"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<path d="M-110 500V690C-110 716-80 716-50 716" />
				<path d="M-110 640H-184V614" />
				<path d="M-110 680C-40 680-10 668 30 666H120" />
				<path d="M-110 716C-140 740-160 760-168 790" />
			</g>

			{/* County roads: grass ditches, gravel, wheel tracks. */}
			<rect
				x={-FAR}
				y={road.y0}
				width={FAR * 2}
				height={road.y1 - road.y0}
				fill={land.verge}
			/>
			<rect
				x={road.x0}
				y={-FAR}
				width={road.x1 - road.x0}
				height={FAR * 2}
				fill={land.verge}
			/>
			<rect
				x={-FAR}
				y={road.y0 + 22}
				width={FAR * 2}
				height="36"
				fill={land.gravel}
			/>
			<rect
				x={road.x0 + 22}
				y={-FAR}
				width="36"
				height={FAR * 2}
				fill={land.gravel}
			/>
			<g stroke={land.track} strokeWidth="3.5">
				<path
					d={`M${-FAR} ${road.y0 + 33}H${FAR}M${-FAR} ${road.y0 + 47}H${FAR}`}
				/>
				<path
					d={`M${road.x0 + 33} ${-FAR}V${FAR}M${road.x0 + 47} ${-FAR}V${FAR}`}
				/>
			</g>
			{/* Field gate and the drive. */}
			<rect
				x="-312"
				y={road.y0 - 6}
				width="24"
				height="30"
				fill={land.gravel}
			/>
			<rect
				x="-121"
				y={road.y1 - 24}
				width="22"
				height="30"
				fill={land.gravel}
			/>

			{/* Fence lines. */}
			<g fill="none" stroke="#e9e1bf" strokeOpacity="0.5" strokeWidth="2.4">
				<path d={pathOf(demoParcel, true)} />
				<path d="M-2000 -400H-430" strokeOpacity="0.28" />
				<path d={`M-412 ${road.y1}V930H180V${road.y1}`} strokeOpacity="0.35" />
			</g>

			{/* Shadows, then what casts them. */}
			<g fill={land.shadow} fillOpacity="0.34">
				{trees.map((tree) => (
					<circle
						key={`${tree.x},${tree.y}`}
						cx={tree.x + tree.r * SUN}
						cy={tree.y + tree.r * SUN}
						r={tree.r}
					/>
				))}
				{roofs.map((roof) => (
					<rect
						key={`${roof.x},${roof.y}`}
						x={roof.x + 9}
						y={roof.y + 9}
						width={roof.w}
						height={roof.h}
					/>
				))}
				{bins.map((bin) => (
					<circle
						key={`${bin.x},${bin.y}`}
						cx={bin.x + 10}
						cy={bin.y + 10}
						r={bin.r}
					/>
				))}
			</g>
			{roofs.map((roof) => (
				<g key={`${roof.x},${roof.y}`}>
					<rect
						x={roof.x}
						y={roof.y}
						width={roof.w}
						height={roof.h}
						fill={roof.dark}
					/>
					<rect
						x={roof.x}
						y={roof.y}
						width={roof.ridge === "ns" ? roof.w / 2 : roof.w}
						height={roof.ridge === "ew" ? roof.h / 2 : roof.h}
						fill={roof.light}
					/>
				</g>
			))}
			{bins.map((bin) => (
				<g key={`${bin.x},${bin.y}`}>
					<circle cx={bin.x} cy={bin.y} r={bin.r} fill="#aeb4b4" />
					<circle
						cx={bin.x - bin.r * 0.14}
						cy={bin.y - bin.r * 0.14}
						r={bin.r * 0.8}
						fill="#dfe3e1"
					/>
					<circle cx={bin.x} cy={bin.y} r={bin.r * 0.16} fill="#8b9292" />
				</g>
			))}
			{trees.map((tree) => (
				<g key={`${tree.x},${tree.y}`}>
					<circle
						cx={tree.x}
						cy={tree.y}
						r={tree.r}
						fill={land.tree[tree.tone]}
					/>
					<circle
						cx={tree.x - tree.r * 0.2}
						cy={tree.y - tree.r * 0.2}
						r={tree.r * 0.66}
						fill={land.treeLight[tree.tone]}
					/>
				</g>
			))}
		</g>
	);
});
