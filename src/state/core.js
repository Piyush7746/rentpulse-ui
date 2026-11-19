// Small building blocks for the app state, which lives in React Context
// (see AppStateProvider.jsx). No external state library is used.
//
// Actions are plain objects: { type, payload }.
// Async actions are functions `(dispatch, getState) => Promise` that dispatch
// `<type>/pending`, then `<type>/fulfilled` or `<type>/rejected`.
// `dispatch(asyncAction(arg))` returns a promise of the final action with an
// `.unwrap()` method that resolves to the payload or throws the rejection.

/** Plain action creator: `setSearchTerm('x')` -> `{ type: 'ui/setSearchTerm', payload: 'x' }`. */
export function createAction(type) {
  const actionCreator = (payload) => ({ type, payload })
  actionCreator.type = type
  actionCreator.toString = () => type
  return actionCreator
}

class RejectWithValue {
  constructor(payload) {
    this.payload = payload
  }
}

const serializeError = (error) => {
  if (error && typeof error === 'object') {
    const { name, message, stack, code } = error
    return { name, message, stack, code }
  }
  return { message: String(error) }
}

const unwrapResult = (action) => {
  if (action.error) {
    throw action.meta.rejectedWithValue ? action.payload : action.error
  }
  return action.payload
}

/**
 * Async action creator.
 * `payloadCreator(arg, { dispatch, getState, rejectWithValue })` returns the
 * payload, or `rejectWithValue(value)` to reject with a specific value.
 */
export function createAsyncAction(type, payloadCreator) {
  const pending = `${type}/pending`
  const fulfilled = `${type}/fulfilled`
  const rejected = `${type}/rejected`

  const actionCreator = (arg) => (dispatch, getState) => {
    const promise = (async () => {
      dispatch({ type: pending, meta: { arg } })
      let finalAction
      try {
        const result = await payloadCreator(arg, {
          dispatch,
          getState,
          rejectWithValue: (value) => new RejectWithValue(value),
        })
        finalAction = result instanceof RejectWithValue
          ? { type: rejected, payload: result.payload, error: { message: 'Rejected' }, meta: { arg, rejectedWithValue: true } }
          : { type: fulfilled, payload: result, meta: { arg } }
      } catch (error) {
        finalAction = { type: rejected, payload: undefined, error: serializeError(error), meta: { arg, rejectedWithValue: false } }
      }
      dispatch(finalAction)
      return finalAction
    })()
    return Object.assign(promise, { arg, unwrap: () => promise.then(unwrapResult) })
  }

  actionCreator.typePrefix = type
  actionCreator.pending = pending
  actionCreator.fulfilled = fulfilled
  actionCreator.rejected = rejected
  return actionCreator
}

/**
 * Reducer from a map of `actionType -> (state, action) => newState`.
 * Handlers must return a new object instead of mutating `state`.
 */
export function createReducer(initialState, handlers) {
  return (state = initialState, action) => {
    const handler = handlers[action.type]
    return handler ? handler(state, action) : state
  }
}

// Immutable list helpers shared by the domain reducers.
export const prependItem = (items, item) => [item, ...items]
export const prependIfMissing = (items, item) =>
  items.some((existing) => existing.id === item.id) ? items : [item, ...items]
export const replaceById = (items, item) => {
  const index = items.findIndex((existing) => existing.id === item.id)
  if (index === -1) return items
  const next = items.slice()
  next[index] = item
  return next
}
export const removeById = (items, id) => items.filter((item) => item.id !== id)
