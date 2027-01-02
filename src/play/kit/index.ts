// Everything a story needs, from one place: import from "../../kit/index.ts".
export { at, last, must, pickFrom } from "./at.ts";
export * from "./art.tsx";
export { PickPlace, Piece, Spot, ToKitty } from "./drag.tsx";
export type { OnPlace, PieceProps, SpotProps } from "./drag.tsx";
export {
  BAR_PX,
  Grid,
  GridAt,
  GridGapAt,
  GridGapSpot,
  GridGapTap,
  GridPiece,
  GridSpot,
  GridTap,
  cellBox,
  fitPitch,
  gapBox,
  gridGeometry,
  useGrid,
} from "./grid.tsx";
export type { CellRect, FitShape, GridCell, GridFly, GridLine, GridOutline, Pitch, Reserve } from "./grid.tsx";
export { ClockFace, ClockHand, useClock, useClockShown } from "./clock.tsx";
export { TurnButton } from "./turn-button.tsx";
export type { ClockAround, ClockFaceProps, ClockInput, ClockLabels, ClockSlice, ClockSpoke, ClockSweep } from "./clock.tsx";
export { DigitalClock } from "./digital-clock.tsx";
export type { Ease } from "./turning.tsx";
export { Dial, useDial } from "./dial.tsx";
export type { DialHand, DialSlice, DialSlot, DialTurn } from "./dial.tsx";
export { MonthSheet, dayAt, sheetSize } from "./calendar.tsx";
export type { DayLook } from "./calendar.tsx";
export {
  GOLD,
  HAND_INK,
  PASSED_COLOR,
  TURN_COLORS,
  angleAt,
  clampValue,
  clockDigits,
  crossings,
  forwardPos,
  forwardTo,
  handGap,
  handsApart,
  hm,
  mod,
  pointerDeg,
  polar,
  posAngle,
  snapValue,
  spanDeg,
  unwrapDelta,
  wedgePath,
} from "./clock-math.ts";
export type { HandKind, Ring, Scale } from "./clock-math.ts";
export { MONTHS, WEEKDAYS, addDays, daysIn, monthAt, monthLayout, spanLayout } from "./calendar-math.ts";
export {
  PIECES,
  addPiece,
  fewestPieces,
  money,
  moneyWords,
  pieceCaption,
  pieceFromKey,
  pieceKey,
  pieceName,
  price,
  splitAmount,
  splitPieceId,
  stackName,
  stackOrder,
  stacksOf,
  stacksTotal,
  takePiece,
} from "./money-math.ts";
export type { Minor, MoneyForm, MoneyPiece, PerLang, Stacks } from "./money-math.ts";
export { MoneySource, MoneyTray } from "./money.tsx";
export { NumberLine } from "./number-line.tsx";
export type { NlArc, NlMark, NumberLineProps } from "./number-line.tsx";
export { gaugeLayout, nlBaseHeight, nlHeight, nlLayout, nlLayoutLoose, nlLong, nlRulerTicks, nlSnap, nlTicks, nlZoomInto, nlZoomSpan } from "./number-line-math.ts";
export type { NlLayout, NlLook, NlView, RulerTick, RulerTickSize } from "./number-line-math.ts";
export { HundredBoard } from "./hundred-board.tsx";
export type { BoardLayer, HundredBoardProps } from "./hundred-board.tsx";
export { cellOf, columnOf, lineOf, multiplesOf, numberAt, openThroughLineOf } from "./hundred-math.ts";
export { Decision, showMe, useHelp } from "./guide.tsx";
export { celebrate, useKitty } from "./kitty.tsx";
export { rovingNext } from "./roving.ts";
export type { RovingKey } from "./roving.ts";
export { MotionTapButton, TapButton, useRoving, useTapGate } from "./targets.tsx";
export { focusLost, useFocusRecovery } from "./focus.ts";
export { useLangChange } from "./lang-change.ts";
export { nudgeWatch, useWatch, useWatching } from "./turn.tsx";
export { useSteps } from "./steps.tsx";
export type { StepDef, Steps } from "./steps.tsx";
export type { StepKind } from "./limits.ts";
export type { Kitty, SayOptions } from "./kitty.tsx";
export {
  KITTY_CLAIM_P,
  KITTY_RIGHT_P,
  afterMisses,
  answerOptions,
  claimRound,
  drawAvoiding,
  drawNumbers,
  keepsAway,
  kittyRight,
  pictureOrder,
  poolOptions,
  randInt,
  shuffle,
  useMisses,
  usePractice,
} from "./practice.ts";
export type { Avoid, Band, Draw, Past, Practice, PracticeSpec, Ranges } from "./practice.ts";
export { sfx, wrongPickSound } from "./sound.ts";
export { NUMBERS, joined, numberLine, pick, variants } from "./pieces.ts";
export type { Variants } from "./pieces.ts";
export type { SoundName } from "./sound.ts";
export { count, one, sein, trCase, trToo } from "./numbers.ts";
export type { TrCase } from "./numbers.ts";
export { KIT } from "./text.ts";
export { soundsOf } from "./speech.ts";
// U01 for the shell (App.tsx); useSteps imports the rest from resume.ts itself.
export { RESUME_KEY, forgetResume, readResume, setOpenStory } from "./resume.ts";
export { CATEGORIES, DoorIcon } from "./categories.tsx";
export type { Category } from "./categories.tsx";
export { defineStory } from "./types.ts";
export { lazyStory, preloadStory } from "./lazy-story.ts";
export { StoryClips, registerOffline } from "./offline.ts";
export type { Bi, CategoryId, Lang, Mood, StoryDef } from "./types.ts";
export {
  Actions,
  BackArrow,
  BackPill,
  BigButton,
  Card,
  CountBadge,
  Hint,
  MathCard,
  MoreExamples,
  NextButton,
  Pile,
  PracticeBar,
  PractiseButton,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  useCounting,
} from "./ui.tsx";
export type { Counting } from "./ui.tsx";
// Motion: one value per kind of moment (README "Motion").
export { EMPH, FLY, FLY_MS, GLOW, MISS_HELP_AT, POP, SHOW_BEAT, WRONG_PICK } from "./tuning.ts";
export { calmMotion, useCalmMotion } from "./motion.ts";
export { JudgeButtons, NumberChoices, SameOrDifferent, WHY_SETTLE_MS, WhyChooser } from "./decide.tsx";
export type { JudgeChoice, Reason } from "./decide.tsx";
export { BalanceScale, panWidth, tiltOf } from "./balance-scale.tsx";
export type { Tilt } from "./balance-scale.tsx";
export { CountStrip, PatternBoard, countBlockFit, countUnitFit, patternFit, ruleAt, useMeasuredWidth } from "./pattern-board.tsx";
export type { PatternArc, PatternBoardProps, PatternRule } from "./pattern-board.tsx";
export { markSeen, wasSeen } from "./seen.ts";
export { PawMark } from "./paw.tsx";
// Measuring (units, ruler, jug, slide piece, estimate card).
export { UNITS, UNIT_WORDS, convert, mcm, mixedText, mixedWords, partnerOf, splitUnits, unitAt, unitRank, unitSymbol, unitText, unitWord, unitWords, unitsOf, usedIn } from "./units.ts";
export type { Unit, UnitBand, UnitId, UnitKind, UnitRef } from "./units.ts";
export { LevelGauge } from "./level-gauge.tsx";
export type { LevelGaugeProps } from "./level-gauge.tsx";
export { SlidePiece } from "./slide-piece.tsx";
export type { SlidePieceProps } from "./slide-piece.tsx";
export { ESTIMATE_LABELS, EstimateCard } from "./estimate-card.tsx";
export type { EstimateCardProps, EstimateValue } from "./estimate-card.tsx";
// Geometry (flat shapes, solids, folds, nets).
export {
  SHAPE_PAD,
  cornerMark,
  drawPolygon,
  interiorAngles,
  isRectangle,
  isRightAngle,
  isSquare,
  minCornerGap,
  outsidePoint,
  parallelogram,
  polygonOk,
  rectangle,
  regularPolygon,
  rightCorners,
  selfCrossing,
  shapeLayout,
  sideLengths,
  sideMidpoints,
} from "./shape-math.ts";
export type { Box, PolygonRules, Pt, ShapeLayout } from "./shape-math.ts";
export { ShapeSvg } from "./shape-svg.tsx";
export type { ShapeLine, ShapeSvgProps } from "./shape-svg.tsx";
export { SOLID_COUNTS, solidLayout, solidModel } from "./solid-math.ts";
export type {
  CurvedKind,
  Place,
  PolyKind,
  SolidArc,
  SolidCounts,
  SolidDims,
  SolidEdge,
  SolidFace,
  SolidKind,
  SolidLayout,
  SolidLayoutOpts,
  SolidLine,
  SolidModel,
  SolidVertex,
} from "./solid-math.ts";
export { SolidSvg } from "./solid-svg.tsx";
export type { SolidSvgProps } from "./solid-svg.tsx";
export { clipPolygon, foldGeometry, hingeAxis, liftZ, mirrorAcross } from "./fold-math.ts";
export type { FoldFlap, FoldGeometry, FoldLine } from "./fold-math.ts";
export { FoldView, Hinge } from "./fold.tsx";
export type { FoldRun, FoldViewProps, HingeProps } from "./fold.tsx";
export { CUBE_NETS, cubeNet, cuboidNet, foldNet, netTree, netVerdict } from "./net-math.ts";
export type { FoldedFace, HingeSide, NetFace, NetTree, NetVerdict } from "./net-math.ts";
export { NET_TAP_UNIT, NetFold } from "./net-fold.tsx";
export type { NetFoldProps } from "./net-fold.tsx";
// Interaction (free targets over a picture, picture choices).
export { FreeTargets } from "./free-targets.tsx";
export type { FreeTarget } from "./free-targets.tsx";
export { freeBox, freeClamp, freeScale, gridEdge, isFreeLine } from "./free-math.ts";
export type { EdgeSide, FreeBox, FreeLine, FreePlace, FreePoint } from "./free-math.ts";
export { PictureChoices } from "./picture-choices.tsx";
export type { PictureOption } from "./picture-choices.tsx";
// Things: everyday objects to measure and compare.
export { THING_IDS, THING_NAME, ThingPic, smallGlass } from "./things.tsx";
export type { ThingId } from "./things.tsx";
