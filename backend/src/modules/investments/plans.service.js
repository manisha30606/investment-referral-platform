"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlansService = void 0;
class PlansService {
  plansRepository;
  constructor(plansRepository) {
    this.plansRepository = plansRepository;
  }
  listActivePlans() {
    return this.plansRepository.findActive();
  }
}
exports.PlansService = PlansService;
