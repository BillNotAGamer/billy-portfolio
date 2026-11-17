# LAB1 original camera source

Original editable open camera/look-target Bezier curves, authored with installed Blender5.3. No third-party model, texture, HDRI, client evidence or concept pixels used. Runtime environment/exhibit geometry is original code-owned Three geometry; the curves alone are authored in Blender.

`export_path.py` creates the original .blend and JSON, refusing to overwrite reviewed native source. To export an edited native file, use the owner-installed absolute Blender executable with `--background <edited.blend> --python assets-source/museum-lab1/export_edited_path.py -- <new-output.json>`. The new output must not exist. Review coordinates/clearance before promoting it manually; do not overwrite old evidence. No extra system or Python package is needed. Native re-export currently matches runtime241 samples exactly.

Prototype: set process-scoped BILLY_MUSEUM_LAB1=1, run npm run build then npm run start on127.0.0.1:3210; visit /museum-lab/journey-01/en or /vi. Disabled by default. The known Next security reminder may interrupt a first default build; preserve that failure and do not interpret retry success as remediation. No deployment approved.
