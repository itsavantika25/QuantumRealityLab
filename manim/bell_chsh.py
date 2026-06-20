"""
Manim scene: Bell / CHSH violation.
Render: manim -pqh bell_chsh.py BellChsh
"""

from manim import *
import numpy as np

QUANTUM = 2 * np.sqrt(2)
CLASSICAL = 2


class BellChsh(Scene):
    def construct(self):
        title = Text("Bell inequality (CHSH)", font_size=36).to_edge(UP)
        self.play(Write(title))

        state = MathTex(
            r"|\Phi^+\rangle = \frac{1}{\sqrt{2}}(|00\rangle + |11\rangle)"
        ).scale(0.8).next_to(title, DOWN)
        self.play(Write(state))
        self.wait(0.5)

        bars = VGroup(
            self._bar("Classical bound", CLASSICAL, RED),
            self._bar("Quantum maximum", QUANTUM, YELLOW),
            self._bar("Measured S", QUANTUM, TEAL),
        ).arrange(DOWN, buff=0.6).shift(DOWN * 0.5)

        for b in bars:
            self.play(GrowFromEdge(b, LEFT), run_time=0.8)
        self.wait(2)

    def _bar(self, label: str, value: float, color) -> VGroup:
        scale = 1.8
        bar = Rectangle(
            width=value * scale,
            height=0.35,
            fill_color=color,
            fill_opacity=0.85,
            stroke_width=0,
        )
        txt = Text(f"{label}: {value:.3f}", font_size=28).next_to(bar, LEFT, buff=0.2)
        return VGroup(txt, bar).arrange(RIGHT, buff=0.3)
