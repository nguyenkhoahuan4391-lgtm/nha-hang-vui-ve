"""Master Studio v3.1.0 Builder — locks AgX Medium High Contrast + Compositor Albedo/Normal Denoise."""
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from v3_studio_core import save_master_studio


if __name__ == "__main__":
    save_master_studio()
