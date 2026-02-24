import PptxGenJS from 'pptxgenjs';
import type { PersonNode, OrgEdge, LayoutDirection } from '../types/orgChart';
import { getLayoutedElements } from '../layout/dagre';

// Gleeds brand colours
const GLEEDS = {
  yellow: 'F7C400',
  marble: 'F5F5F5',
  obsidian: '3C3C3C',
  copperOrange: 'DA4F27',
  patinaGreen: '3D792C',
  titaniumBlue: '001366',
  white: 'FFFFFF',
  black: '000000',
};

// Department → Gleeds secondary colour for the card accent
const DEPT_ACCENT: Record<string, string> = {
  Executive: GLEEDS.yellow,
  Technology: GLEEDS.titaniumBlue,
  Finance: GLEEDS.patinaGreen,
  Product: GLEEDS.copperOrange,
  Marketing: GLEEDS.copperOrange,
  Operations: GLEEDS.patinaGreen,
  HR: GLEEDS.titaniumBlue,
  Sales: GLEEDS.copperOrange,
};

function getDeptAccent(dept?: string): string {
  if (!dept) return GLEEDS.obsidian;
  return DEPT_ACCENT[dept] ?? GLEEDS.obsidian;
}

// Card dimensions in inches
const CARD_W = 2.0;
const CARD_H = 0.9;
const SLIDE_W = 13.333;
const SLIDE_H = 7.5;
const MARGIN = 0.6;
const HEADER_H = 1.0;
const FOOTER_H = 0.5;

export function exportToGleedsPptx(
  nodes: PersonNode[],
  edges: OrgEdge[],
  direction: LayoutDirection,
  title = 'Organogram',
) {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'Gleeds';
  pptx.company = 'Gleeds';
  pptx.title = title;

  // ── Use layouted positions to place cards ──
  const { nodes: layouted } = getLayoutedElements(nodes, edges, direction);

  if (layouted.length === 0) {
    const slide = pptx.addSlide();
    slide.background = { color: GLEEDS.white };
    slide.addText('No data in organogram', {
      x: 0, y: 0, w: '100%', h: '100%',
      align: 'center', valign: 'middle',
      fontSize: 24, fontFace: 'Arial', color: GLEEDS.obsidian,
    });
    pptx.writeFile({ fileName: `${title}.pptx` });
    return;
  }

  // Calculate bounding box of all nodes (dagre pixel positions)
  const xs = layouted.map((n) => n.position.x);
  const ys = layouted.map((n) => n.position.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs) + 220; // node width in dagre
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys) + 100; // node height in dagre
  const chartW = maxX - minX;
  const chartH = maxY - minY;

  // Available drawing area on the slide
  const drawW = SLIDE_W - MARGIN * 2;
  const drawH = SLIDE_H - HEADER_H - FOOTER_H - MARGIN;

  // Scale to fit
  const scaleX = drawW / (chartW || 1);
  const scaleY = drawH / (chartH || 1);
  const scale = Math.min(scaleX, scaleY, 0.025); // cap so cards don't get huge

  const cardW = Math.min(CARD_W, 220 * scale);
  const cardH = Math.min(CARD_H, 100 * scale);

  // Centre the chart in the available area
  const scaledChartW = chartW * scale;
  const scaledChartH = chartH * scale;
  const offsetX = MARGIN + (drawW - scaledChartW) / 2;
  const offsetY = HEADER_H + (drawH - scaledChartH) / 2;

  function toSlideX(px: number) {
    return offsetX + (px - minX) * scale;
  }
  function toSlideY(py: number) {
    return offsetY + (py - minY) * scale;
  }

  // ── Build slide ──
  const slide = pptx.addSlide();
  slide.background = { color: GLEEDS.white };

  // Header bar — Gleeds Yellow accent line
  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: SLIDE_W, h: 0.06,
    fill: { color: GLEEDS.yellow },
  });

  // Title
  slide.addText(title, {
    x: MARGIN, y: 0.15, w: SLIDE_W - MARGIN * 2, h: 0.6,
    fontSize: 22, fontFace: 'Arial', bold: true,
    color: GLEEDS.obsidian,
  });

  // Subtle separator under title
  slide.addShape(pptx.ShapeType.rect, {
    x: MARGIN, y: 0.8, w: 1.5, h: 0.03,
    fill: { color: GLEEDS.yellow },
  });

  // ── Draw edges (lines between cards) ──
  const nodeMap = new Map(layouted.map((n) => [n.id, n]));

  for (const edge of edges) {
    const source = nodeMap.get(edge.source);
    const target = nodeMap.get(edge.target);
    if (!source || !target) continue;

    // Source bottom centre → target top centre (for TB)
    const sx = toSlideX(source.position.x) + cardW / 2;
    const sy = toSlideY(source.position.y) + cardH;
    const tx = toSlideX(target.position.x) + cardW / 2;
    const ty = toSlideY(target.position.y);

    if (direction === 'TB') {
      // Draw an elbow: vertical from source, then horizontal, then vertical to target
      const midY = (sy + ty) / 2;

      // Vertical from source down to midY
      slide.addShape(pptx.ShapeType.line, {
        x: sx, y: sy, w: 0, h: midY - sy,
        line: { color: GLEEDS.obsidian, width: 1, dashType: 'solid' },
      });
      // Horizontal from source.x to target.x at midY
      const lx = Math.min(sx, tx);
      const lw = Math.abs(tx - sx);
      if (lw > 0.01) {
        slide.addShape(pptx.ShapeType.line, {
          x: lx, y: midY, w: lw, h: 0,
          line: { color: GLEEDS.obsidian, width: 1, dashType: 'solid' },
        });
      }
      // Vertical from midY down to target
      slide.addShape(pptx.ShapeType.line, {
        x: tx, y: midY, w: 0, h: ty - midY,
        line: { color: GLEEDS.obsidian, width: 1, dashType: 'solid' },
      });
    } else {
      // LR: horizontal from source right to target left
      const srcRight = toSlideX(source.position.x) + cardW;
      const srcMidY = toSlideY(source.position.y) + cardH / 2;
      const tgtLeft = toSlideX(target.position.x);
      const tgtMidY = toSlideY(target.position.y) + cardH / 2;
      const midX = (srcRight + tgtLeft) / 2;

      slide.addShape(pptx.ShapeType.line, {
        x: srcRight, y: srcMidY, w: midX - srcRight, h: 0,
        line: { color: GLEEDS.obsidian, width: 1, dashType: 'solid' },
      });
      if (Math.abs(tgtMidY - srcMidY) > 0.01) {
        const ly = Math.min(srcMidY, tgtMidY);
        slide.addShape(pptx.ShapeType.line, {
          x: midX, y: ly, w: 0, h: Math.abs(tgtMidY - srcMidY),
          line: { color: GLEEDS.obsidian, width: 1, dashType: 'solid' },
        });
      }
      slide.addShape(pptx.ShapeType.line, {
        x: midX, y: tgtMidY, w: tgtLeft - midX, h: 0,
        line: { color: GLEEDS.obsidian, width: 1, dashType: 'solid' },
      });
    }
  }

  // ── Draw person cards ──
  for (const node of layouted) {
    const cx = toSlideX(node.position.x);
    const cy = toSlideY(node.position.y);
    const accent = getDeptAccent(node.data.department);

    // Card background with rounded corners
    slide.addShape(pptx.ShapeType.roundRect, {
      x: cx, y: cy, w: cardW, h: cardH,
      rectRadius: 0.05,
      fill: { color: GLEEDS.white },
      shadow: { type: 'outer', blur: 3, offset: 1, opacity: 0.15, color: '000000' },
      line: { color: 'D0D0D0', width: 0.5 },
    });

    // Accent bar at top of card
    slide.addShape(pptx.ShapeType.rect, {
      x: cx + 0.05, y: cy, w: cardW - 0.1, h: 0.06,
      fill: { color: accent },
      rectRadius: 0.03,
    });

    // Name
    slide.addText(node.data.name, {
      x: cx + 0.1, y: cy + 0.1, w: cardW - 0.2, h: 0.3,
      fontSize: 10, fontFace: 'Arial', bold: true,
      color: GLEEDS.obsidian,
      valign: 'middle',
    });

    // Role
    slide.addText(node.data.role, {
      x: cx + 0.1, y: cy + 0.35, w: cardW - 0.2, h: 0.25,
      fontSize: 8, fontFace: 'Arial',
      color: '666666',
      valign: 'top',
    });

    // Department badge
    if (node.data.department) {
      slide.addText(node.data.department, {
        x: cx + 0.1, y: cy + cardH - 0.25, w: cardW - 0.2, h: 0.2,
        fontSize: 7, fontFace: 'Arial',
        color: '999999',
        valign: 'middle',
      });
    }
  }

  // ── Footer ──
  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: SLIDE_H - FOOTER_H, w: SLIDE_W, h: FOOTER_H,
    fill: { color: GLEEDS.marble },
  });

  slide.addText('gleeds.com', {
    x: SLIDE_W - MARGIN - 2, y: SLIDE_H - FOOTER_H, w: 2, h: FOOTER_H,
    fontSize: 8, fontFace: 'Arial', color: GLEEDS.obsidian,
    align: 'right', valign: 'middle',
  });

  // ── Save ──
  pptx.writeFile({ fileName: `${title}.pptx` });
}
