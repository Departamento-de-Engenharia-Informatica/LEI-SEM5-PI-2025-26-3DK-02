import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { Observable } from 'rxjs';
import { OperationPlanService } from '../../services/operation-plan.service';
import { OperationPlanDTO } from '../../models/operation-plan.dto';

@Injectable({ providedIn: 'root' })
export class OperationPlansResolver
  implements Resolve<OperationPlanDTO[]> {

  constructor(private service: OperationPlanService) {}

  resolve(): Observable<OperationPlanDTO[]> {
    return this.service.getAll();
  }
}
