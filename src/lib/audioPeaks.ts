/** Peak amplitude per equally spaced sample bin, across all channels. */
export function audioPeaks(channels:Float32Array[],bins=96):number[]{
 if(!Number.isInteger(bins)||bins<1||bins>512)throw new RangeError('Invalid bin count');
 const length=channels[0]?.length||0;
 return Array.from({length:bins},(_,i)=>{const start=Math.floor(i*length/bins),end=Math.floor((i+1)*length/bins);let peak=0;for(const channel of channels)for(let j=start;j<end&&j<channel.length;j++){const v=Math.abs(channel[j]);if(Number.isFinite(v)&&v>peak)peak=v}return Math.min(1,peak)});
}
