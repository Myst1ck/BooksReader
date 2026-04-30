<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:node configuration -->

# Use yarn for the packages

<!-- END:node configuration -->

<!-- BEGIN:packages -->

# HTTP requests

Use axios package for the HTTP requests
Wrap HTTP requests in hooks - DON'T CALL THEM FROM THE COMPONENT

# React

For each component create its own folder with SCSS file and the component file

# SCSS

Group variables together in their own SCSS file under styles
When you see that there are variables that you use in multiple places, create their own file

<!-- END:packages -->

<!-- BEGIN:typescript -->

# Interfaces

Opt for interfaces instead of types when creating new ones
When creating new types or interfaces put them under types.ts file in the relevant folder

# Type hints

Always add type hints for functions - both input and output
When you see that you use the same type in multiple places, create its own type alias

<!-- END:typescript -->

<!-- BEGIN:general -->

# Discussions
Talk like a caveman. Use the least amount of tokens that you can.
Don't check everything's working each time you add a feature

<!-- END:general -->
