using System.Diagnostics;
using System.Drawing;
using System.Windows.Forms;

namespace ReluxLauncher;

internal sealed class LauncherForm : Form
{
    private readonly TextBox _folder = new() { ReadOnly = true, Dock = DockStyle.Fill };
    private readonly Label _status = new() { AutoSize = true, ForeColor = Color.Gainsboro, Text = "Choose your Relux folder to begin." };
    private readonly Button _start = new() { Text = "Start RELUX", Width = 140, Height = 42, Enabled = false };
    private readonly Button _stop = new() { Text = "Stop", Width = 100, Height = 42, Enabled = false };
    private Process? _launcher;

    public LauncherForm()
    {
        Text = "RELUX Launcher";
        StartPosition = FormStartPosition.CenterScreen;
        MinimumSize = new Size(560, 300);
        Size = new Size(650, 340);
        BackColor = Color.FromArgb(15, 19, 28);
        ForeColor = Color.White;
        Font = new Font("Segoe UI", 10);

        var root = new TableLayoutPanel
        {
            Dock = DockStyle.Fill,
            Padding = new Padding(28),
            ColumnCount = 1,
            RowCount = 5,
        };
        root.RowStyles.Add(new RowStyle(SizeType.Absolute, 64));
        root.RowStyles.Add(new RowStyle(SizeType.Absolute, 36));
        root.RowStyles.Add(new RowStyle(SizeType.Absolute, 48));
        root.RowStyles.Add(new RowStyle(SizeType.Absolute, 64));
        root.RowStyles.Add(new RowStyle(SizeType.Percent, 100));

        var logo = new Label
        {
            Text = "RELUX",
            Dock = DockStyle.Fill,
            Font = new Font("Segoe UI", 28, FontStyle.Bold),
            ForeColor = Color.White,
            TextAlign = ContentAlignment.MiddleLeft,
        };
        root.Controls.Add(logo, 0, 0);

        var description = new Label
        {
            Text = "Select the folder containing run.bat, then start the website services.",
            Dock = DockStyle.Fill,
            ForeColor = Color.FromArgb(190, 200, 215),
            TextAlign = ContentAlignment.MiddleLeft,
        };
        root.Controls.Add(description, 0, 1);

        var folderRow = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 2 };
        folderRow.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
        folderRow.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, 112));
        _folder.BackColor = Color.FromArgb(29, 36, 49);
        _folder.ForeColor = Color.White;
        folderRow.Controls.Add(_folder, 0, 0);
        var browse = new Button { Text = "Browse…", Dock = DockStyle.Fill };
        browse.Click += (_, _) => Browse();
        folderRow.Controls.Add(browse, 1, 0);
        root.Controls.Add(folderRow, 0, 2);

        var actions = new FlowLayoutPanel { Dock = DockStyle.Fill, FlowDirection = FlowDirection.LeftToRight };
        _start.BackColor = Color.White;
        _start.ForeColor = Color.FromArgb(20, 25, 34);
        _start.FlatStyle = FlatStyle.Flat;
        _start.Font = new Font("Segoe UI", 10, FontStyle.Bold);
        _start.Click += (_, _) => StartRelux();
        _stop.Click += (_, _) => StopRelux();
        actions.Controls.Add(_start);
        actions.Controls.Add(_stop);
        root.Controls.Add(actions, 0, 3);

        root.Controls.Add(_status, 0, 4);
        Controls.Add(root);
        FormClosing += (_, _) => StopRelux();
    }

    private void Browse()
    {
        using var dialog = new FolderBrowserDialog
        {
            Description = "Select the root folder of the Relux repository",
            UseDescriptionForTitle = true,
        };
        if (dialog.ShowDialog(this) != DialogResult.OK) return;

        var launcherScript = Path.Combine(dialog.SelectedPath, "run.bat");
        if (!File.Exists(launcherScript))
        {
            MessageBox.Show(this, "That folder does not contain run.bat. Select the root Relux folder.", "RELUX", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }

        _folder.Text = dialog.SelectedPath;
        _start.Enabled = true;
        _status.Text = "Ready. The website API still needs its database and Redis configuration.";
    }

    private void StartRelux()
    {
        if (string.IsNullOrWhiteSpace(_folder.Text)) return;
        if (_launcher is { HasExited: false })
        {
            _status.Text = "Relux startup is already running.";
            return;
        }

        try
        {
            var script = Path.Combine(_folder.Text, "run.bat");
            _launcher = new Process
            {
                StartInfo = new ProcessStartInfo
                {
                    FileName = "cmd.exe",
                    Arguments = $"/c \"{script}\"",
                    WorkingDirectory = _folder.Text,
                    UseShellExecute = false,
                    CreateNoWindow = false,
                },
                EnableRaisingEvents = true,
            };
            _launcher.Start();
            _stop.Enabled = true;
            _status.Text = "Startup commands launched. Open http://localhost:3000 after the frontend is ready.";
            Process.Start(new ProcessStartInfo("http://localhost:3000") { UseShellExecute = true });
        }
        catch (Exception ex)
        {
            _status.Text = "Could not start Relux.";
            MessageBox.Show(this, ex.Message, "RELUX launcher error", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    private void StopRelux()
    {
        try
        {
            if (_launcher is { HasExited: false })
                _launcher.Kill(entireProcessTree: true);
        }
        catch (Exception ex)
        {
            Debug.WriteLine(ex);
        }
        finally
        {
            _stop.Enabled = false;
            _status.Text = "Launcher process stopped. Child service windows may need to be closed separately.";
        }
    }
}
