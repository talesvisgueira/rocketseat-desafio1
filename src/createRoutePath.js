export function createRoutePath(path) {

    const routeParametersRegex = /:([a-zA-Z0-9_]+)/g;

    const pathWithWithParams = path.replaceAll(routeParametersRegex, '(?<$1>[a-z0-9\-_]+)');

    const pathRegex = new RegExp(`^${pathWithWithParams}(?<query>\\?(.*))?$`);
    return pathRegex;
}