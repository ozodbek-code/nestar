export enum Message {
    SOMETHING_WENT_WRONG = 'Something went wrong',
    NO_DATA_FOUND = 'No data found',
    CREATED_FAILED = 'Creation failed',
    UPDATED_FAILED = 'Updation failed',
    REMOVED_FAILED = 'Removal failed',
    UPLOAD_FAILED = 'Upload failed',
    BAD_REQUEST = 'Bad request',

    NO_MEMBER_NICK = 'No member nick found',
    BLOCKED_USER = 'You have been blocked by the user',
    WRONG_PASSWORD = 'Wrong password, please try again',
    NOT_AUTHENTICATED = 'You are not authenticated, please login first',
    TOKEN_NOT_EXIST = 'Bearer Token is not provided!',
    ONLY_SPECIAL_ROLES_ALLOWED = 'Allowed only for members with specific roles',
    NOT_ALLOWED_REQUEST = 'You are not allowed to perform this request',
    PROVIDE_ALLOWED_FORMAT = 'Please provide jpg, jpeg or png images!',
    SELF_SUBSCRIPTION_DENIED = 'Self subscription is denied!',
}