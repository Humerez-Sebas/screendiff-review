/** One element of a page layout. Position and size are percentages of the canvas. */
export interface LayoutElement {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly text: string;
}
