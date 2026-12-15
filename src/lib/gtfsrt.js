// Small GTFS-realtime protobuf reader for the MTA subway trip feeds.
// It reads only the fields the app needs and skips everything else.

function reader(bytes) {
  let pos = 0;
  const varint = () => {
    let result = 0;
    let mul = 1;
    for (;;) {
      const b = bytes[pos++];
      result += (b & 0x7f) * mul;
      if (b < 0x80) return result;
      mul *= 128;
    }
  };
  const skip = (wire) => {
    if (wire === 0) varint();
    else if (wire === 1) pos += 8;
    else if (wire === 2) {
      const len = varint(); // read first: varint() moves pos
      pos += len;
    }
    else if (wire === 5) pos += 4;
    else throw new Error('protobuf wire type ' + wire);
  };
  return {
    get pos() { return pos; },
    varint,
    skip,
    bytes: () => {
      const len = varint();
      const out = bytes.subarray(pos, pos + len);
      pos += len;
      return out;
    },
  };
}

const decoder = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;
function str(b) {
  if (decoder) return decoder.decode(b);
  let s = '';
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); // feed ids are ASCII
  return s;
}

function fields(bytes, onField) {
  const r = reader(bytes);
  while (r.pos < bytes.length) {
    const key = r.varint();
    const field = Math.floor(key / 8);
    const wire = key & 7;
    if (!onField(field, wire, r)) r.skip(wire);
  }
}

function stopTimeEvent(bytes) {
  let time = 0;
  fields(bytes, (f, w, r) => {
    if (f === 2 && w === 0) { time = r.varint(); return true; }
    return false;
  });
  return time;
}

function stopTimeUpdate(bytes) {
  const u = { stopId: '', arrival: 0, departure: 0 };
  fields(bytes, (f, w, r) => {
    if (f === 4 && w === 2) { u.stopId = str(r.bytes()); return true; }
    if (f === 2 && w === 2) { u.arrival = stopTimeEvent(r.bytes()); return true; }
    if (f === 3 && w === 2) { u.departure = stopTimeEvent(r.bytes()); return true; }
    return false;
  });
  return u;
}

function tripDescriptor(bytes) {
  const t = { tripId: '', routeId: '' };
  fields(bytes, (f, w, r) => {
    if (f === 1 && w === 2) { t.tripId = str(r.bytes()); return true; }
    if (f === 5 && w === 2) { t.routeId = str(r.bytes()); return true; }
    return false;
  });
  return t;
}

function tripUpdate(bytes) {
  const tu = { trip: null, stops: [] };
  fields(bytes, (f, w, r) => {
    if (f === 1 && w === 2) { tu.trip = tripDescriptor(r.bytes()); return true; }
    if (f === 2 && w === 2) { tu.stops.push(stopTimeUpdate(r.bytes())); return true; }
    return false;
  });
  return tu;
}

// Returns [{ tripId, routeId, stops: [{ stopId, arrival, departure }] }]
export function decodeTripUpdates(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const out = [];
  fields(bytes, (f, w, r) => {
    if (f !== 2 || w !== 2) return false;
    fields(r.bytes(), (ef, ew, er) => {
      if (ef !== 3 || ew !== 2) return false;
      const tu = tripUpdate(er.bytes());
      if (tu.trip && tu.stops.length) out.push({ tripId: tu.trip.tripId, routeId: tu.trip.routeId, stops: tu.stops });
      return true;
    });
    return true;
  });
  return out;
}
