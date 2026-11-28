import { CanDeactivateFn } from '@angular/router';

export const modalGuard: CanDeactivateFn<unknown> = (
  _component,
  _currentRoute,
  _currentState,
  _nextState,
) => {
  // // const c = await lastValueFrom(inject(ModalService).modalCount$);
  // // return inject(ModalService).modalCount$.pipe(
  // //   tap((x) => {
  // //     console.log('open modals ' + x);
  // //   }),
  // //   take(1),
  // //   map((count) => count === 0),
  // //   tap((a) => {
  // //     console.log('guard');
  // //     console.log(a);
  // //   }),
  // // );
  // const c = await lastValueFrom(inject(ModalService).modalCount$);
  // console.log(c);
  return true;
};
