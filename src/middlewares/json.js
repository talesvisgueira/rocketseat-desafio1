export async function json(req, res, next) {

    const buffers = [];

    for await (const chunk of req) {
        buffers.push(chunk);
    }

    try {
        req.body = JSON.parse(Buffer.concat(buffers).toString());
        res.setHeader('Content-Type', 'application/json');
    } catch (error) {
        res.setHeader('Content-Type', 'multipart/form-data');
        req.body = Buffer.concat(buffers).toString();
    }

    if (next) {
        return next();
    }
}