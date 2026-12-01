"""Triagem de documentos climáticos sobre o instrumento congelado GreenRisk."""

__version__ = "0.1.0"

from .core import dividir, ler, pontuar_sinais, triar

__all__ = ["dividir", "ler", "pontuar_sinais", "triar", "__version__"]
