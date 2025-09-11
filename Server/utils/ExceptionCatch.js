module.exports.handleFileError = (filename, error) => {
    if (error.code === "ENOENT") {
        return `⚠️ File ${filename} does not exist.`;
    } 
    if (error instanceof SyntaxError) {
        return `⚠️ File ${filename} contains invalid JSON string.`;
    }
    return `❌ Adding account list for file ${filename} failed.`;
};

module.exports.handleValidationError = (error) => {
    if (error.code === 11000) {
        return `Duplicate input data, please check again.`;
    } 
    if (error.name === "ValidationError") {
        return `Missing required information, please check again.`;
    }
    if (error.name === "CastError") {
        return `The input data does not exist or has been deleted, please check again.`;
    }
    return `An error occurred during the operation, please check again.`;
};
``` ✅  

Do you want me to also **make the wording more user-friendly** (e.g., “Oops! Something went wrong…”) instead of literal translation?
