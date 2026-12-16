"""Resolve overlapping Inter outlines before triangulating the 3D letters."""
import json
from pathlib import Path
import pathops
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.varLib.instancer import instantiateVariableFont

root = Path(__file__).resolve().parents[2]
font = TTFont(root / 'assets/inter.woff2')
units = font['head'].unitsPerEm
class Outlines(BasePen):
    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.edges = []
    def emit(self, name, *points):
        self.edges.append([name] + [round(v/units, 6) for xy in points for v in xy])
    def _moveTo(self, p):
        self.emit('moveTo', p)
    def _lineTo(self, p):
        self.emit('lineTo', p)
    def _qCurveToOne(self, a, b):
        self.emit('quadraticCurveTo', a, b)
    def _curveToOne(self, a, b, c):
        self.emit('bezierCurveTo', a, b, c)
    def _closePath(self):
        self.emit('close')

faces = {}
for weight in (535, 680):
    face = instantiateVariableFont(font, {'wght':weight})
    glyphs = face.getGlyphSet()
    mapping = face.getBestCmap()
    data = {}
    for code in [*range(32,127),183]:
        glyph = glyphs[mapping[code]]
        # Variable type can double back on itself inside a single contour,
        # especially at the joins in M, W and V. A font rasterizer applies
        # the nonzero winding rule there. A mesh needs simple contours first.
        outline = pathops.Path()
        glyph.draw(outline.getPen(glyphSet=glyphs))
        outline.simplify(fix_winding=True, clockwise=True)
        pen = Outlines(glyphs)
        outline.draw(pen)
        data[chr(code)] = [glyph.width / units, pen.edges, outline.area / units**2]
    faces[weight] = data

output = root / '.work/prism/letters.json'
output.parent.mkdir(exist_ok=True, parents=True)
output.write_text(json.dumps(faces,separators=(',', ':')))
