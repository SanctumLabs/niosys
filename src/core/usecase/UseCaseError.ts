interface UseCaseErr {
    message: string;
}

export default abstract class UseCaseError implements UseCaseErr {
    public readonly message: string;
    
    constructor (message: string) {
        this.message = message;
    }
}
