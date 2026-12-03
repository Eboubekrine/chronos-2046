export function assertDemoProject(project) {
    if (!project.startsWith('demo-'))
        throw new Error(`Projet Firebase non-demo interdit : ${project}`);
    return project;
}
