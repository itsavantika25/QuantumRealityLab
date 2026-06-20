"""
Manim scene: Mach-Zehnder phase sweep.
Render: manim -pqh mzi_explainer.py MziFringe
Requires: pip install manim
"""

from manim import *
import numpy as np


class MziFringe(Scene):
    def construct(self):
        title = Text("Mach–Zehnder interferometer", font_size=36).to_edge(UP)
        self.play(Write(title))

        phi_tracker = ValueTracker(0)
        p0_label = always_redraw(
            lambda: MathTex(
                r"P(|0\rangle) = \cos^2(\phi/2) = "
                f"{np.cos(phi_tracker.get_value() / 2) ** 2:.3f}"
            ).scale(0.7).next_to(title, DOWN)
        )
        self.add(p0_label)

        axes = Axes(
            x_range=[0, TAU, TAU / 4],
            y_range=[0, 1.1, 0.25],
            x_length=9,
            y_length=4,
            axis_config={"color": GREY},
        ).shift(DOWN * 0.5)
        graph = always_redraw(
            lambda: axes.plot(
                lambda x: np.cos(x / 2) ** 2,
                x_range=[0, phi_tracker.get_value()],
                color=TEAL,
            )
        )
        dot = always_redraw(
            lambda: Dot(
                axes.c2p(
                    phi_tracker.get_value(),
                    np.cos(phi_tracker.get_value() / 2) ** 2,
                ),
                color=YELLOW,
            )
        )
        phi_tex = always_redraw(
            lambda: MathTex(r"\phi = ", f"{phi_tracker.get_value():.2f}")
            .scale(0.8)
            .to_corner(DR)
        )

        self.play(Create(axes), Create(graph), FadeIn(dot), FadeIn(phi_tex))
        self.play(phi_tracker.animate.set_value(TAU), run_time=6, rate_func=linear)
        note = Text(
            "Visualization aids intuition; probabilities come from amplitudes.",
            font_size=24,
            color=GREY_B,
        ).to_edge(DOWN)
        self.play(FadeIn(note))
        self.wait(1)
