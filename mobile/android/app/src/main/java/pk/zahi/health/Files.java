package pk.zahi.health;
import android.content.*;import android.database.*;import android.net.Uri;import android.os.ParcelFileDescriptor;import android.provider.OpenableColumns;import java.io.*;
/** Lets a PDF or picture viewer read one opened report. Access is granted per file, read-only. */
public class Files extends ContentProvider {
  static File dir(Context c){File d=new File(c.getCacheDir(),"open");d.mkdirs();return d;}
  private File file(Uri u) throws FileNotFoundException {String n=u.getLastPathSegment();if(n==null||!n.matches("[a-z0-9-]+\\.(pdf|jpg|png)"))throw new FileNotFoundException();File f=new File(dir(getContext()),n);if(!f.exists())throw new FileNotFoundException();return f;}
  @Override public boolean onCreate(){return true;}
  @Override public ParcelFileDescriptor openFile(Uri u,String mode) throws FileNotFoundException {return ParcelFileDescriptor.open(file(u),ParcelFileDescriptor.MODE_READ_ONLY);}
  @Override public String getType(Uri u){String s=String.valueOf(u.getLastPathSegment());return s.endsWith("pdf")?"application/pdf":s.endsWith("png")?"image/png":"image/jpeg";}
  @Override public Cursor query(Uri u,String[] p,String s,String[] a,String o){MatrixCursor c=new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE});try{File f=file(u);c.addRow(new Object[]{f.getName(),f.length()});}catch(FileNotFoundException ignored){}return c;}
  @Override public Uri insert(Uri u,ContentValues v){return null;}
  @Override public int delete(Uri u,String s,String[] a){return 0;}
  @Override public int update(Uri u,ContentValues v,String s,String[] a){return 0;}
}
