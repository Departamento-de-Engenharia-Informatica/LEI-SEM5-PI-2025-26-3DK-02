import { UniqueEntityID } from '../core/domain/UniqueEntityID';
import { Result } from '../core/logic/Result';

interface PrivacyPolicyProps {
  version: number;
  content: string;
  createdAt: Date;
  createdBy: string;
}

export class PrivacyPolicy {
  private readonly _id: UniqueEntityID;
  private readonly props: PrivacyPolicyProps;

  private constructor(props: PrivacyPolicyProps, id?: UniqueEntityID) {
    this._id = id ?? new UniqueEntityID();
    this.props = props;
  }

  get id(): UniqueEntityID {
    return this._id;
  }

  get version(): number {
    return this.props.version;
  }

  get content(): string {
    return this.props.content;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get createdBy(): string {
    return this.props.createdBy;
  }


  public static create(
    version: number,
    content: string,
    createdBy: string
  ): Result<PrivacyPolicy> {

    if (version <= 0) {
      return Result.fail('Privacy Policy version must be greater than 0');
    }

    if (!content || content.trim().length === 0) {
      return Result.fail('Privacy Policy content cannot be empty');
    }

    if (!createdBy || createdBy.trim().length === 0) {
      return Result.fail('Privacy Policy must have an author');
    }

    return Result.ok(
      new PrivacyPolicy({
        version,
        content,
        createdAt: new Date(),
        createdBy,
      })
    );
  }
}
